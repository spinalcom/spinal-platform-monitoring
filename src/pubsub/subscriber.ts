// server.ts
import * as express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

import * as cors from 'cors';


const app = express();
app.use(express.json());
app.use(cors());
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:8080", "http://localhost:3000", "http://146.59.157.197:8080"],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

const agentSockets = new Map<string, any>(); // macAddress (via serverID) → socketId
const agentProcesses = new Map<string, any>(); // macAddress → Liste des processus
const agentInfo = new Map<string, any>(); // macAddress → Infos de l'agent

io.on("connection", (socket) => {
  console.log("Nouveau socket connecté :", socket.id);

  socket.on("register-agent", (data, callback) => {
    console.log("📡 Agent registration request:", JSON.stringify(data));
    
    try {
      const { serverID, macAddress, registerKey, type, capabilities, version } = data;
      
      // Utiliser macAddress si serverID n'est pas fourni (rétrocompatibilité)
      const agentId = serverID || macAddress;
      
      // Validation
      if (!agentId) {
        const error = { 
          success: false, 
          error: 'Missing serverID or macAddress',
          receivedData: data,
          expectedFormat: { serverID: 'string', registerKey: 'optional', type: 'optional' }
        };
        console.warn('⚠️ Invalid registration:', error);
        if (callback) callback(error);
        return;
      }

      // Vérifier la clé d'enregistrement (optionnel)
      const expectedKey = process.env.REGISTER_KEY || "defaultKey";
      if (registerKey && registerKey !== expectedKey) {
        const error = { success: false, error: 'Invalid register key' };
        console.warn('⚠️ Invalid register key:', registerKey);
        if (callback) callback(error);
        return;
      }

      // Enregistrer l'agent
      agentSockets.set(agentId, socket);
      agentInfo.set(agentId, {
        serverID: agentId,
        socketId: socket.id,
        type: type || 'unknown',
        capabilities: capabilities || [],
        version: version || '1.0.0',
        lastSeen: new Date(),
        connected: true
      });

      // Marquer le socket avec l'ID du serveur
      (socket as any).serverID = agentId;

      console.log(`✅ Agent registered: ${agentId} (Socket: ${socket.id})`);
      console.log(`📊 Total agents connected: ${agentSockets.size}`);

      // Demander immédiatement la liste des processus
      setTimeout(() => {
        socket.emit('get-process-list', { 
          timestamp: new Date().toISOString(),
          requestId: `req_${Date.now()}`
        });
      }, 1000);

      const response = { 
        success: true, 
        serverID: agentId, 
        message: 'Agent registered successfully',
        timestamp: new Date().toISOString()
      };
      
      if (callback) callback(response);

    } catch (error) {
      console.error('❌ Error registering agent:', error);
      const errorResponse = { success: false, error: error.message };
      if (callback) callback(errorResponse);
    }
  });

  // Alternative: support du format "register" pour compatibilité
  socket.on("register", (data) => {
    const { macAddress } = data;
    if (macAddress) {
      agentSockets.set(macAddress, socket);
      agentInfo.set(macAddress, {
        serverID: macAddress,
        socketId: socket.id,
        type: 'legacy',
        capabilities: [],
        version: '1.0.0',
        lastSeen: new Date(),
        connected: true
      });
      (socket as any).serverID = macAddress;
      console.log(`✅ Agent enregistré (format register) : ${macAddress} -> ${socket.id}`);
    }
  });

  // Gestion des déconnexions
  socket.on("disconnect", () => {
    console.log(`❌ Socket déconnecté : ${socket.id}`);
    
    if ((socket as any).serverID) {
      // Marquer l'agent comme déconnecté
      const info = agentInfo.get((socket as any).serverID);
      if (info) {
        info.connected = false;
        info.lastSeen = new Date();
        agentInfo.set((socket as any).serverID, info);
      }

      // Supprimer de la map des sockets actifs
      agentSockets.delete((socket as any).serverID);
      
      console.log(`🔌 Agent ${(socket as any).serverID} disconnected`);
      console.log(`📊 Total agents connected: ${agentSockets.size}`);

      // Notifier les clients web
      io.emit('agent-disconnected', {
        serverID: (socket as any).serverID,
        timestamp: new Date().toISOString()
      });
    } else {
      // Trouve et supprime l'agent de la Map (méthode de fallback)
      for (const [macAddress, socketObj] of agentSockets.entries()) {
        if (socketObj.id === socket.id) {
          agentSockets.delete(macAddress);
          console.log(`🗑️ Agent ${macAddress} supprimé de la liste (socket ${socket.id})`);
          break;
        }
      }
    }
  });

  // Réception d'une commande directe depuis le frontend (optionnel)
  socket.on("restart-vm", (data) => {
    const targetSocket = agentSockets.get(data.macAddress || data.serverID);
    if (targetSocket) {
      console.log(`🔄 Redirection commande restart-vm vers ${data.macAddress || data.serverID}`);
      targetSocket.emit("restart-vm", data);
    } else {
      console.warn(`Aucun agent enregistré pour identifiant=${data.macAddress || data.serverID}`);
      console.log("Agents enregistrés :", Array.from(agentSockets.keys()));
    }
  });

  // Gestion des commandes de redémarrage de processus
  socket.on("restart-process", (data) => {
    const targetSocket = agentSockets.get(data.macAddress || data.serverID);
    if (targetSocket) {
      console.log(`🔄 Redirection commande restart-process vers ${data.macAddress || data.serverID}`);
      targetSocket.emit("restart-process", data);
    } else {
      console.warn(`Aucun agent enregistré pour identifiant=${data.macAddress || data.serverID}`);
      console.log("Agents enregistrés :", Array.from(agentSockets.keys()));
    }
  });

  // Gestion des demandes de liste des processus
  socket.on("get-process-list", (data) => {
    const targetSocket = agentSockets.get(data.macAddress || data.serverID);
    if (targetSocket) {
      console.log(`📋 Demande liste processus vers ${data.macAddress || data.serverID}`);
      targetSocket.emit("get-process-list", data);
    } else {
      console.warn(`Aucun agent enregistré pour identifiant=${data.macAddress || data.serverID}`);
      console.log("Agents enregistrés :", Array.from(agentSockets.keys()));
    }
  });

  // Réception de la liste des processus depuis l'agent
  socket.on("process-list-response", (data, callback) => {
    const identifier = data.macAddress || data.serverID || (socket as any).serverID;
    console.log(`📋 Liste processus reçue de ${identifier}:`, data.processes?.length || 0, "processus");
    console.log(`📊 Détails processus: ${JSON.stringify(data.processes?.slice(0, 2) || [])}...`); // Montre les 2 premiers
    
    if ((socket as any).serverID && data.processes) {
      // Stocker les processus
      const processData = {
        processes: data.processes,
        lastUpdate: new Date().toISOString(),
        processCount: data.processes.length
      };
      
      agentProcesses.set((socket as any).serverID, processData);
      console.log(`💾 Stocké ${processData.processCount} processus pour agent ${(socket as any).serverID}`);

      // Mettre à jour le cache (rétrocompatibilité avec macAddress)
      if (data.macAddress) {
        processListCache.set(data.macAddress, data.processes);
        console.log(`💾 Cache mis à jour pour macAddress: ${data.macAddress}`);
      }
      processListCache.set((socket as any).serverID, data.processes);

      // Diffuser aux clients web
      io.emit('process-list-updated', {
        serverID: (socket as any).serverID,
        processes: data.processes,
        processCount: data.processes.length,
        timestamp: new Date().toISOString()
      });
      
      console.log(`📡 Diffusé mise à jour processus: ${data.processes.length} processus`);
    }

    if (callback) callback({ success: true, processCount: data.processes?.length || 0 });
  });
  

  socket.on('action-result', (data) => {
    console.log(`📬 Action result received from ${data.macAddress || data.serverID}:`, data);
    io.emit('action-result-update', data); // broadcast aux clients web
  });

  // Réception de la liste des processus depuis l'agent (format process-list)
  socket.on('process-list', (data) => {
    console.log('📥 Received process list from agent:', data.macAddress || data.serverID || (socket as any).serverID);
    console.log('📊 Process count:', data.processList?.length || 0);
    console.log('🕐 Timestamp:', data.timestamp);
    console.log('📂 Source:', data.source || 'Unknown'); // 'VM_Monitoring_File'
    
    if (data.processList && data.processList.length > 0) {
      console.log('📋 Premier processus exemple:', JSON.stringify(data.processList[0]));
    }
    
    // Traiter la liste des processus si l'agent est enregistré
    if ((socket as any).serverID && data.processList) {
      const processData = {
        processes: data.processList,
        lastUpdate: data.timestamp || new Date().toISOString(),
        processCount: data.processList.length,
        source: data.source || 'process-list-event'
      };
      
      agentProcesses.set((socket as any).serverID, processData);
      console.log(`💾 Stocké ${processData.processCount} processus pour agent ${(socket as any).serverID} (source: ${processData.source})`);

      // Mettre à jour le cache (rétrocompatibilité avec macAddress)
      if (data.macAddress) {
        processListCache.set(data.macAddress, data.processList);
        console.log(`💾 Cache mis à jour pour macAddress: ${data.macAddress}`);
      }
      processListCache.set((socket as any).serverID, data.processList);

      // Diffuser aux clients web
      io.emit('process-list-updated', {
        serverID: (socket as any).serverID,
        processes: data.processList,
        processCount: data.processList.length,
        timestamp: data.timestamp || new Date().toISOString(),
        source: data.source
      });
      
      console.log(`📡 Diffusé mise à jour processus: ${data.processList.length} processus (source: ${data.source})`);
    } else {
      console.warn('⚠️ Agent non enregistré ou pas de liste de processus');
    }
  });

  // Nouveau: Support du format pm2-process-update
  socket.on('pm2-process-update', (data, callback) => {
    console.log('📋 Received PM2 process update from agent:', (socket as any).serverID);
    
    try {
      const { processes, timestamp } = data;
      
      if (!(socket as any).serverID) {
        console.warn('⚠️ Received process update from unregistered agent');
        if (callback) callback({ success: false, error: 'Agent not registered' });
        return;
      }

      // Stocker les processus
      agentProcesses.set((socket as any).serverID, {
        processes: processes || [],
        lastUpdate: timestamp || new Date().toISOString(),
        processCount: (processes || []).length
      });

      console.log(`✅ Updated ${(processes || []).length} processes for ${(socket as any).serverID}`);

      // Diffuser les processus à tous les clients web connectés
      io.emit('process-list-updated', {
        serverID: (socket as any).serverID,
        processes: processes || [],
        processCount: (processes || []).length,
        timestamp: new Date().toISOString()
      });

      const response = { 
        success: true, 
        message: 'Processes updated successfully',
        processCount: (processes || []).length
      };
      
      if (callback) callback(response);

    } catch (error) {
      console.error('❌ Error processing PM2 update:', error);
      if (callback) callback({ success: false, error: error.message });
    }
  });

  // Heartbeat/ping
  socket.on('ping', (callback) => {
    if ((socket as any).serverID) {
      const info = agentInfo.get((socket as any).serverID);
      if (info) {
        info.lastSeen = new Date();
        agentInfo.set((socket as any).serverID, info);
      }
    }
    
    if (callback) callback({ 
      pong: true, 
      timestamp: new Date().toISOString() 
    });
  });
});

// Stockage temporaire des listes de processus par agent
const processListCache = new Map<string, any[]>(); // macAddress → processes[]

// 🌐 ROUTES API POUR LE MONITORING
app.get('/api/agents', (req, res) => {
  const agents = Array.from(agentInfo.entries()).map(([serverID, info]) => ({
    serverID,
    ...info,
    hasProcesses: agentProcesses.has(serverID),
    processCount: agentProcesses.get(serverID)?.processCount || 0
  }));

  res.json({
    success: true,
    agents,
    totalAgents: agents.length,
    connectedAgents: agents.filter(a => a.connected).length
  });
});

app.get('/api/processes/:serverID', (req, res) => {
  const { serverID } = req.params;
  console.log(`📋 Requête API processus pour serveur: ${serverID}`);
  
  const processData = agentProcesses.get(serverID);
  
  if (!processData) {
    console.warn(`❌ Aucun processus trouvé pour serveur: ${serverID}`);
    console.log("📊 Serveurs avec processus:", Array.from(agentProcesses.keys()));
    return res.status(404).json({
      success: false,
      error: 'No processes found for this server',
      serverID,
      availableServers: Array.from(agentProcesses.keys()),
      totalServersWithProcesses: agentProcesses.size
    });
  }

  console.log(`✅ ${processData.processCount} processus trouvés pour ${serverID}`);
  
  res.json({
    success: true,
    serverID,
    processCount: processData.processCount,
    lastUpdate: processData.lastUpdate,
    ...processData
  });
});

app.post('/api/restart/:serverID/:processId', (req, res) => {
  const { serverID, processId } = req.params;
  
  const agentSocket = agentSockets.get(serverID);
  if (!agentSocket) {
    return res.status(404).json({
      success: false,
      error: `Agent ${serverID} not connected`
    });
  }

  // Émettre via Socket.IO avec callback
  agentSocket.emit('restart-process', {
    processId,
    pm2_id: processId,
    timestamp: new Date().toISOString()
  }, (response) => {
    res.json(response || { success: true, message: 'Restart command sent' });
  });
});

// API pour récupérer la liste des processus
app.get("/process-list/:macAddress", async (req, res) => {
  const { macAddress } = req.params;
  console.log("📋 Requête liste processus pour agent :", macAddress);

  const targetSocket = agentSockets.get(macAddress);
  
  if (!targetSocket) {
    console.error(`❌ Agent non trouvé pour MAC: ${macAddress}`);
    console.log("📊 Agents actuellement connectés:", Array.from(agentSockets.keys()));
    return res.status(404).json({ 
      error: "Agent not connected", 
      macAddress,
      connectedAgents: Array.from(agentSockets.keys()),
      totalConnectedAgents: agentSockets.size
    });
  }

  // Envoyer la demande à l'agent
  targetSocket.emit("get-process-list", { macAddress });
  console.log("✅ Demande de liste processus envoyée à l'agent");

  // Attendre la réponse (avec timeout)
  const timeout = setTimeout(() => {
    console.warn(`⏰ Timeout pour agent ${macAddress} - Aucune réponse en 10 secondes`);
    res.status(408).json({ 
      error: "Timeout: Agent did not respond", 
      macAddress,
      timeout: "10 seconds"
    });
  }, 10000); // 10 secondes de timeout

  // Écouter la réponse de l'agent
  const responseHandler = (data) => {
    if (data.macAddress === macAddress) {
      clearTimeout(timeout);
      targetSocket.off("process-list-response", responseHandler);
      
      console.log(`📊 Processus bruts reçus de ${macAddress}:`, data.processes?.length || 0);
      
      // Formater la réponse avec les champs demandés
      const formattedProcesses = data.processes.map(process => ({
        pid: process.pid,
        pm2_id: process.pm2_id,
        name: process.name,
        status: process.status,
        path: process.path,
        restarts: process.restarts,
        memory: process.memory,
        cpu: process.cpu
      }));

      console.log(`✅ ${formattedProcesses.length} processus formatés pour ${macAddress}`);

      // Stocker en cache
      processListCache.set(macAddress, formattedProcesses);

      const response = {
        success: true,
        macAddress,
        timestamp: new Date().toISOString(),
        processCount: formattedProcesses.length,
        rawProcessCount: data.processes?.length || 0,
        processes: formattedProcesses
      };

      console.log(`📤 Réponse finale: ${response.processCount} processus envoyés`);
      res.json(response);
    }
  };

  targetSocket.on("process-list-response", responseHandler);
});

// API pour redémarrer un processus
app.post("/restart-process", (req, res) => {
  const { macAddress, pm2_id, processId, processName } = req.body;
  console.log("🚀 Requête de redémarrage de processus reçue :", req.body);

  const targetSocket = agentSockets.get(macAddress);
  
  console.log("Recherche agent avec MAC :", macAddress);
  console.log("Agents enregistrés :", Array.from(agentSockets.keys()));

  if (!targetSocket) {
    console.error(`❌ Agent non trouvé pour MAC: ${macAddress}`);
    return res.status(404).json({ error: "Agent not connected", macAddress });
  }

  console.log(`🚀 Envoi commande restart à ${macAddress} pour process :`, processId || processName || pm2_id);
  console.log(`Socket ID cible : ${targetSocket.id}`);

  // Envoie la commande à l'agent
  targetSocket.emit("restart-process", { processId, processName, pm2_id });
  console.log("✅ Événement restart-process émis vers le client");

  res.json({ status: "sent", macAddress, processId, processName, pm2_id });
});

// Endpoint HTTP pour le frontend Vue.js (redémarrage VM)
app.post("/restart-vm", (req, res) => {
  console.log("Requête de redémarrage reçue :", req.body);
  
  const { macAddress, reason } = req.body;
  const targetSocket = agentSockets.get(macAddress);
  
  console.log("Recherche agent avec MAC :", macAddress);
  console.log("Agents enregistrés :", Array.from(agentSockets.keys()));
  
  if (targetSocket) {
    console.log(`Envoi de la commande de redémarrage à l'agent ${macAddress}`);
    console.log(`Socket ID cible : ${targetSocket.id}`);
    targetSocket.emit("restart-vm", { macAddress, reason });
    console.log("✅ Événement restart-vm émis vers le client");
    res.json({ status: "sent", macAddress });
  } else {
    console.error(`❌ Agent non trouvé pour MAC: ${macAddress}`);
    res.status(404).json({ error: "Agent not connected", macAddress });
  }
});

// API pour récupérer la liste de tous les processus de tous les agents connectés
app.get("/process-list", (req, res) => {
  console.log("📋 Requête liste de tous les processus");

  const connectedAgents = Array.from(agentSockets.keys());
  
  if (connectedAgents.length === 0) {
    console.log("⚠️ Aucun agent connecté");
    return res.json({
      success: true,
      message: "Aucun agent connecté",
      agents: [],
      totalProcesses: 0,
      connectedAgents: 0
    });
  }

  const agents = connectedAgents.map(agentId => {
    const cachedProcesses = processListCache.get(agentId) || [];
    const agentProcessData = agentProcesses.get(agentId);
    
    return {
      agentId,
      macAddress: agentId, // pour rétrocompatibilité
      processes: cachedProcesses,
      processCount: cachedProcesses.length,
      lastUpdate: agentProcessData?.lastUpdate || "No data",
      hasData: cachedProcesses.length > 0
    };
  });

  const totalProcesses = agents.reduce((sum, agent) => sum + agent.processCount, 0);

  console.log(`📊 Résumé: ${connectedAgents.length} agents, ${totalProcesses} processus total`);
  agents.forEach(agent => {
    console.log(`  - Agent ${agent.agentId}: ${agent.processCount} processus`);
  });

  const result = {
    success: true,
    timestamp: new Date().toISOString(),
    connectedAgents: connectedAgents.length,
    totalProcesses,
    agentsWithData: agents.filter(a => a.hasData).length,
    agents
  };

  res.json(result);
});

// 📊 NOUVELLE API: Statistiques détaillées
app.get('/api/stats', (req, res) => {
  console.log("📊 Requête statistiques détaillées");
  
  const connectedAgents = Array.from(agentSockets.keys());
  const agentsWithProcesses = Array.from(agentProcesses.keys());
  const totalProcesses = Array.from(agentProcesses.values()).reduce((sum, data) => sum + data.processCount, 0);
  
  const agentDetails = connectedAgents.map(agentId => {
    const processData = agentProcesses.get(agentId);
    const agentInfoData = agentInfo.get(agentId);
    
    return {
      agentId,
      isConnected: agentSockets.has(agentId),
      hasProcesses: !!processData,
      processCount: processData?.processCount || 0,
      lastUpdate: processData?.lastUpdate || 'Never',
      type: agentInfoData?.type || 'unknown',
      version: agentInfoData?.version || 'unknown',
      lastSeen: agentInfoData?.lastSeen || 'Never'
    };
  });
  
  const stats = {
    success: true,
    timestamp: new Date().toISOString(),
    summary: {
      connectedAgents: connectedAgents.length,
      agentsWithProcesses: agentsWithProcesses.length,
      totalProcesses,
      averageProcessesPerAgent: agentsWithProcesses.length > 0 ? Math.round(totalProcesses / agentsWithProcesses.length) : 0
    },
    agents: agentDetails
  };
  
  console.log(`📊 Stats générées: ${stats.summary.connectedAgents} agents, ${stats.summary.totalProcesses} processus`);
  res.json(stats);
});

// 📊 STATISTIQUES ET MONITORING
setInterval(() => {
  const totalProcesses = Array.from(agentProcesses.values()).reduce((sum, data) => sum + data.processCount, 0);
  console.log(`📊 Server Stats: ${agentSockets.size} agents connected, ${agentProcesses.size} servers with processes, ${totalProcesses} total processes`);
  
  // Détail par agent
  if (agentProcesses.size > 0) {
    console.log("📋 Détail par agent:");
    for (const [agentId, data] of agentProcesses.entries()) {
      console.log(`  - ${agentId}: ${data.processCount} processus (${data.lastUpdate})`);
    }
  }
}, 60000); // Toutes les minutes

// 🛡️ GESTION DES ERREURS GLOBALES
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

httpServer.listen(5053, () => {
  console.log("✅ Serveur API/Socket.IO lancé sur port 5053");
  console.log("🌐 CORS enabled for frontend connections");
  console.log("📡 Ready to accept agent registrations");
});
