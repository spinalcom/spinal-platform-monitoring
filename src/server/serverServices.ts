/*
 * Copyright 2023 SpinalCom - www.spinalcom.com
 * 
 * This file is part of SpinalCore.
 * 
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 * 
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 * 
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */

import {
  SERVER_TYPE,
  PLATFORM_LIST,
  MONITORING_SERVICE_RELATION_TYPE_PTR_LST,
  MONITORING_SERVICE_SERVER_RELATION_NAME,
  CATEGORY_NAME,
  SERVER_LIST
} from '../constant';
import {
  SpinalGraphService,
  SpinalGraph,
} from 'spinal-env-viewer-graph-service';
import { OperationError } from '../utilities/operation-error';
import { HttpStatusCode } from '../utilities/http-status-code';
import {
  IServer,
  IServerCreationParams,
  IServerUpdateParams
} from './server.model';
import SpinalMiddleware from '../spinalMiddleware';
import serviceDocumentation from "spinal-env-viewer-plugin-documentation-service"
import { InputDataEndpoint, InputDataEndpointDataType, InputDataEndpointType } from 'spinal-model-bmsnetwork';
import getInstance from '../utilities/NetworkService';
import spinalServiceTimeSeries from '../utilities/spinalTimeSeries';

export class ServerService {
  public spinalMiddleware: SpinalMiddleware = SpinalMiddleware.getInstance();
  public graph: SpinalGraph<any>;
  constructor() {
    this.spinalMiddleware.init();
    this.graph = this.spinalMiddleware.getGraph();
  }


  public async createServer(serverCreationParms: IServerCreationParams
  ): Promise<IServer> {
    console.log("Creating server with parameters:", serverCreationParms);
    const context = SpinalGraphService.getContext('serverList');
    const generator = require('generate-password');
    const serverManagerId = generator.generate({
      length: 30,
      numbers: true,
    });
    console.log("Generated serverManagerId:", serverManagerId);
    const serverObject: IServerCreationParams = {
      type: SERVER_TYPE,
      name: serverCreationParms.name,
      ipAdress: serverCreationParms.ipAdress,
      macAdress: serverCreationParms.macAdress,
      sshLogin: serverCreationParms.sshLogin,
      sshPassword: serverCreationParms.sshPassword,
      boot_timestamp: serverCreationParms.boot_timestamp,
      last_health_time: serverCreationParms.last_health_time,
      serverType: serverCreationParms.serverType,
      serverManagerId: serverManagerId,
      [Symbol.iterator]: function* () {
        let properties = Object.keys(this);
        for (let i of properties) {
          yield [i, this[i]];
        }
      }
    };
    const ServerId = SpinalGraphService.createNode(serverObject, undefined);
    console.log("Created server node ID:", ServerId);

    var res = await SpinalGraphService.addChildInContext(
      context.getId().get(),
      ServerId,
      context.getId().get(),
      MONITORING_SERVICE_SERVER_RELATION_NAME,
      MONITORING_SERVICE_RELATION_TYPE_PTR_LST
    );
    console.log("Added server to context. Result node:", res.getName().get());
    
    const category = await serviceDocumentation.addCategoryAttribute(res, CATEGORY_NAME)
    console.log("Created attribute category:", category);

    for (const [key, value] of serverObject) {
      console.log(`Adding attribute: ${key} => ${value}`);
      await serviceDocumentation.addAttributeByCategoryName(res, category.nameCat, key, value)
    }

    console.log("Added attributes to server node.");

    const rebootObj: InputDataEndpoint = {
      id: "0",
      name: "reboot_history",
      path: "",
      currentValue: serverCreationParms.boot_timestamp,
      unit: 'timestamp',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Date,
      type: InputDataEndpointType.Other,
    };
    const RamObj: InputDataEndpoint = {
      id: "0",
      name: "ram_history",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const usedProcObj: InputDataEndpoint = {
      id: "0",
      name: "usedProc_history",
      path: "",
      currentValue: 0,
      unit: 'percentage',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const cacheObj: InputDataEndpoint = {
      id: "0",
      name: "cache_history",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const swapObj: InputDataEndpoint = {
      id: "0",
      name: "swap_history",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Date,
      type: InputDataEndpointType.Other,
    };
    const DDObj: InputDataEndpoint = {
      id: "0",
      name: "DD_history",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Date,
      type: InputDataEndpointType.Other,
    };
    const fluxObj: InputDataEndpoint = {
      id: "0",
      name: "flux_history",
      path: "",
      currentValue: 0,
      unit: 'flux',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Date,
      type: InputDataEndpointType.Other,
    };
    const cpuUsageObj: InputDataEndpoint = {
      id: "0",
      name: "cpuUsage",
      path: "",
      currentValue: 0,
      unit: 'percentage',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const ramUsageObj: InputDataEndpoint = {
      id: "0",
      name: "ramUsage",
      path: "",
      currentValue: 0,
      unit: 'percentage',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const totalRamObj: InputDataEndpoint = {
      id: "0",
      name: "totalRam",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const freeRamObj: InputDataEndpoint = {
      id: "0",
      name: "freeRam",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const totalDiskObj: InputDataEndpoint = {
      id: "0",
      name: "totalDisk",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const freeDiskObj: InputDataEndpoint = {
      id: "0",
      name: "freeDisk",
      path: "",
      currentValue: 0,
      unit: 'GB',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    const diskUsageObj: InputDataEndpoint = {
      id: "0",
      name: "diskUsage",
      path: "",
      currentValue: 0,
      unit: 'percentage',
      nodeTypeName: 'BmsEndpoint',
      dataType: InputDataEndpointDataType.Integer,
      type: InputDataEndpointType.Other,
    };
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, rebootObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, RamObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, usedProcObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, cacheObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, swapObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, DDObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, fluxObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, cpuUsageObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, ramUsageObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, totalRamObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, freeRamObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, totalDiskObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, freeDiskObj);
    await getInstance().createNewBmsEndpointWithoutContext(ServerId, diskUsageObj);
    if (res !== undefined) {
      return {
        id: res.getId().get(),
        type: res.getType().get(),
        name: res.getName().get(),
        ipAdress: res.info.ipAdress.get(),
        macAdress: res.info.macAddress.get(),
        sshLogin: res.info.sshLogin.get(),
        sshPassword: res.info.sshPassword.get(),
        boot_timestamp: res.info.boot_timestamp.get(),
        last_health_time: res.info.last_health_time.get(),
        serverType: res.info.serverType.get(),
        serverManagerId: res.info.serverManagerId.get(),
      };
    }
  }



  public async updateServer(serverId: string, requestBody: IServerUpdateParams
  ): Promise<IServer> {
    const context = SpinalGraphService.getContext(SERVER_LIST)
    const servers = await context.getChildren(
      MONITORING_SERVICE_SERVER_RELATION_NAME
    );
    for (const server of servers) {
      if (server.getId().get() === serverId) {
        const attrs = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
        for (const attr of attrs) {
          if (attr.label.get() === 'name') serviceDocumentation.setAttributeById(server, attr._server_id, 'name', requestBody.name, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'ipAdress') serviceDocumentation.setAttributeById(server, attr._server_id, 'ipAdress', requestBody.ipAdress, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'macAdress') serviceDocumentation.setAttributeById(server, attr._server_id, 'macAdress', requestBody.macAdress, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'sshLogin') serviceDocumentation.setAttributeById(server, attr._server_id, 'sshLogin', requestBody.sshLogin, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'sshPassword') serviceDocumentation.setAttributeById(server, attr._server_id, 'sshPassword', requestBody.sshPassword, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'boot_timestamp') serviceDocumentation.setAttributeById(server, attr._server_id, 'boot_timestamp', requestBody.boot_timestamp, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'last_health_time') serviceDocumentation.setAttributeById(server, attr._server_id, 'last_health_time', requestBody.last_health_time, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'serverType') serviceDocumentation.setAttributeById(server, attr._server_id, 'serverType', requestBody.serverType, attr.type.get(), attr.unit.get())
          else if (attr.label.get() === 'serverManagerId') serviceDocumentation.setAttributeById(server, attr._server_id, 'serverManagerId', requestBody.serverManagerId, attr.type.get(), attr.unit.get())

        }

        const attrsres = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
        var customerObject: any = {}
        for (const attr of attrsres) {
          if (attr.label.get() === 'id') Object.assign(customerObject, { id: attr.value.get() });
          else if (attr.label.get() === 'type') Object.assign(customerObject, { type: attr.value.get() });
          else if (attr.label.get() === 'name') Object.assign(customerObject, { name: attr.value.get() });
          else if (attr.label.get() === 'ipAdress') Object.assign(customerObject, { ipAdress: attr.value.get() });
          else if (attr.label.get() === 'macAdress') Object.assign(customerObject, { macAdress: attr.value.get() });
          else if (attr.label.get() === 'sshLogin') Object.assign(customerObject, { sshLogin: attr.value.get() });
          else if (attr.label.get() === 'sshPassword') Object.assign(customerObject, { sshPassword: attr.value.get() });
          else if (attr.label.get() === 'boot_timestamp') Object.assign(customerObject, { boot_timestamp: attr.value.get() });
          else if (attr.label.get() === 'last_health_time') Object.assign(customerObject, { last_health_time: attr.value.get() });
          else if (attr.label.get() === 'serverType') Object.assign(customerObject, { serverType: attr.value.get() });
          else if (attr.label.get() === 'serverManagerId') Object.assign(customerObject, { serverManagerId: attr.value.get() });
        }
      }
    }
    return customerObject;
  }







  public async getServers(): Promise<IServer[]> {
    try {
      const context = SpinalGraphService.getContext('serverList')
      const servers = await context.getChildren(
        MONITORING_SERVICE_SERVER_RELATION_NAME
      );
      const arrayServer: IServer[] = []
      for (const server of servers) {
        let serverObject: any = {}
        const attrs = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
        for (const attr of attrs) {
          if (attr.label.get() === 'id') Object.assign(serverObject, { id: attr.value.get() });
          else if (attr.label.get() === 'type') Object.assign(serverObject, { type: attr.value.get() });
          else if (attr.label.get() === 'name') Object.assign(serverObject, { name: attr.value.get() });
          else if (attr.label.get() === 'ipAdress') Object.assign(serverObject, { ipAdress: attr.value.get() });
          else if (attr.label.get() === 'macAdress') Object.assign(serverObject, { macAdress: attr.value.get() });
          else if (attr.label.get() === 'sshLogin') Object.assign(serverObject, { sshLogin: attr.value.get() });
          else if (attr.label.get() === 'sshPassword') Object.assign(serverObject, { sshPassword: attr.value.get() });
          else if (attr.label.get() === 'boot_timestamp') Object.assign(serverObject, { boot_timestamp: attr.value.get() });
          else if (attr.label.get() === 'last_health_time') Object.assign(serverObject, { last_health_time: attr.value.get() });
          else if (attr.label.get() === 'serverType') Object.assign(serverObject, { serverType: attr.value.get() });
          else if (attr.label.get() === 'serverManagerId') Object.assign(serverObject, { serverManagerId: attr.value.get() });
        }
        arrayServer.push(serverObject);
      }
      return arrayServer;
    } catch (error) {
      return error;
    }
  }

  public async getServer(serverId: string): Promise<IServer> {
    try {
      const context = SpinalGraphService.getContext('serverList')
      const servers = await context.getChildren(
        MONITORING_SERVICE_SERVER_RELATION_NAME
      );
      var serverObject: any = {}
      for (const server of servers) {
        if (server.getId().get() === serverId) {
          const attrs = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
          for (const attr of attrs) {
            if (attr.label.get() === 'id') Object.assign(serverObject, { id: attr.value.get() });
            else if (attr.label.get() === 'type') Object.assign(serverObject, { type: attr.value.get() });
            else if (attr.label.get() === 'name') Object.assign(serverObject, { name: attr.value.get() });
            else if (attr.label.get() === 'ipAdress') Object.assign(serverObject, { ipAdress: attr.value.get() });
            else if (attr.label.get() === 'macAdress') Object.assign(serverObject, { macAdress: attr.value.get() });
            else if (attr.label.get() === 'sshLogin') Object.assign(serverObject, { sshLogin: attr.value.get() });
            else if (attr.label.get() === 'sshPassword') Object.assign(serverObject, { sshPassword: attr.value.get() });
            else if (attr.label.get() === 'boot_timestamp') Object.assign(serverObject, { boot_timestamp: attr.value.get() });
            else if (attr.label.get() === 'last_health_time') Object.assign(serverObject, { last_health_time: attr.value.get() });
            else if (attr.label.get() === 'serverType') Object.assign(serverObject, { serverType: attr.value.get() });
            else if (attr.label.get() === 'serverManagerId') Object.assign(serverObject, { serverManagerId: attr.value.get() });
          }
        }
      }
      return serverObject;
    } catch (error) {
      return error;
    }
  }

  public async deleteServer(serverId: string): Promise<void> {
    const context = SpinalGraphService.getContext('serverList')
    const servers = await context.getChildren(
      MONITORING_SERVICE_SERVER_RELATION_NAME
    );
    for (const server of servers) {
      if (server.getId().get() === serverId) {
        await server.removeFromGraph()
      }
    }
  }

  public async pushDataServer(requestBody: any) {

    //const contextInfo = SpinalGraphService.getContext('infoMonitoring');
    //const childrenContextInfo = await contextInfo.getChildren("serverName");
    
    const context = SpinalGraphService.getContext('serverList')
    
    const servers = await context.getChildren(
      MONITORING_SERVICE_SERVER_RELATION_NAME
    );
    
    let serverFound = false;
    
    for (const server of servers) { 
      if (server.info.name.get() === requestBody.infoServer.serverName) {
          console.log("FIND SERVER");
          serverFound = true;
          const attrs = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
          for (const attr of attrs) {
            if (attr.label.get() === 'macAddress') serviceDocumentation.setAttributeById(server, attr._server_id, 'macAddress', requestBody.infoServer.mac, attr.type.get(), attr.unit.get())
            else if (attr.label.get() === 'boot_timestamp') serviceDocumentation.setAttributeById(server, attr._server_id, 'boot_timestamp', requestBody.infoServer.reboot, attr.type.get(), attr.unit.get())
            else if (attr.label.get() === 'last_health_time') serviceDocumentation.setAttributeById(server, attr._server_id, 'last_health_time', Date.now().toString(), attr.type.get(), attr.unit.get())
          }
          // ... existing endpoint update code ...
          const endpoints = await server.getChildren('hasBmsEndpoint')
          for (const endpoint of endpoints) {
            if (endpoint.getName().get() === 'reboot_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.reboot, Date.now());
            } else if (endpoint.getName().get() === 'swap_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.swap, Date.now());
            } else if (endpoint.getName().get() === 'ram_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.ram, Date.now());
            } else if (endpoint.getName().get() === 'DD_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.DD, Date.now());
            } else if (endpoint.getName().get() === 'swap_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.swap, Date.now());
            } else if (endpoint.getName().get() === 'cache_history') {
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.cache, Date.now());
            } else if (endpoint.getName().get() === 'cpuUsage') {
              console.log('Updating cpuUsage endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.cpuUsage, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.cpuUsage);
            } else if (endpoint.getName().get() === 'ramUsage') {
              console.log('Updating ramUsage endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.ramUsage, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.ramUsage);
            } else if (endpoint.getName().get() === 'totalRam') {
              console.log('Updating totalRam endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.totalRam, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.totalRam);
            } else if (endpoint.getName().get() === 'freeRam') {
              console.log('Updating freeRam endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.freeRam, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.freeRam);
            } else if (endpoint.getName().get() === 'totalDisk') {
              console.log('Updating totalDisk endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.totalDisk, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.totalDisk);
            } else if (endpoint.getName().get() === 'freeDisk') {
              console.log('Updating freeDisk endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.freeDisk, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.freeDisk);
              // const load = element.load();

            } else if (endpoint.getName().get() === 'diskUsage') {
              console.log('Updating diskUsage endpoint');
              // @ts-ignore
              SpinalGraphService._addNode(endpoint);
              var timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
              await timeseries.insert(requestBody.infoServer.diskUsage, Date.now());
              const element = await endpoint.getElement();
              element.currentValue.set(requestBody.infoServer.diskUsage);
            }
          }
        
      }
    }

    // 🆕 Créer automatiquement un nouveau serveur si non trouvé
    if (!serverFound) {
      console.log("SERVER NOT FOUND - Creating new server:", requestBody.infoServer.serverName);
      
      const newServerParams: IServerCreationParams = {
        name: requestBody.infoServer.serverName,
        ipAdress: requestBody.infoServer.ipAddress || "unknown",
        macAdress: requestBody.infoServer.mac || "unknown",
        sshLogin: "unknown",
        sshPassword: "unknown",
        boot_timestamp: requestBody.infoServer.reboot || Date.now().toString(),
        last_health_time: Date.now().toString(),
        serverType: "auto-created",
        [Symbol.iterator]: function* () {
          let properties = Object.keys(this);
          for (let i of properties) {
            yield [i, this[i]];
          }
        }
      };

      try {
        const newServer = await this.createServer(newServerParams);
        console.log("✅ New server created automatically:", newServer.id);
        
        // Relancer la mise à jour pour le nouveau serveur
        return await this.pushDataServer(requestBody);
      } catch (error) {
        console.error("❌ Failed to create new server:", error);
        throw new Error(`Failed to auto-create server: ${requestBody.infoServer.serverName}`);
      }
    }
  }


  public async getPushDataServer(serverId: string): Promise<any> {
    try {
      const context = SpinalGraphService.getContext('serverList')
      const servers = await context.getChildren(
        MONITORING_SERVICE_SERVER_RELATION_NAME
      );
      for (const server of servers) {
        if (server.getId().get() === serverId) {

          const serverInfo: any = {
            id: server.getId().get(),
            name: server.getName().get(),
            // Ajout explicite de l'adresse MAC si possible
            macAddress: server.info && server.info.macAddress ? server.info.macAddress.get() : undefined
          };

          // Récupérer les attributs du serveur (IP, type, etc.)
          const attrs = await serviceDocumentation.getAttributesByCategory(server, CATEGORY_NAME);
          for (const attr of attrs) {
            const label = attr.label.get();
            const value = attr.value.get();
            if (['ipAddress', 'macAddress', 'serverType', 'serverManagerId'].includes(label)) {
              serverInfo[label] = value;
            }
          }

          // Liste des noms de métriques à récupérer
          const desiredMetrics = [
            'cpuUsage',
            'ramUsage',
            'diskUsage',
            'freeDisk',
            'totalRam',
            'freeRam',
            'totalDisk'
          ];
          // Récupérer les enfants via la relation "hasBmsEndpoint"
          const metricsNodes = await server.getChildren('hasBmsEndpoint');
          // Parcourir les enfants et récupérer les valeurs des métriques
          for (const metric of metricsNodes) {
            const name = metric.getName().get();  
            if (desiredMetrics.includes(name)) {
              const element = await metric.getElement();
              const currentValue = element.currentValue.get();
              serverInfo[name] = currentValue ?? null;
            }
          }

          return serverInfo;
        }
      }
    } catch (error) {
      console.error(`Erreur dans getPushDataServer pour l'ID ${serverId}:`, error);
      throw error;
    }
  }

public async getMetricsData(serverId: string, endpointName: string, range: string): Promise<any> {
  try {
    // 1. Validation des paramètres
    if (!serverId || typeof serverId !== 'string') {
      throw new Error('serverId must be a valid string');
    }
    if (!endpointName || typeof endpointName !== 'string') {
      throw new Error('endpointName must be a valid string');
    }
    if (!['1h', '1d', '1w'].includes(range)) {
      throw new Error('range must be one of: 1h, 1d, 1w');
    }

    // 2. Récupération du contexte
    const context = SpinalGraphService.getContext('serverList');
    if (!context) throw new Error('serverList context not available');

    // 3. Recherche du serveur
    const servers = await context.getChildren(MONITORING_SERVICE_SERVER_RELATION_NAME);
    const server = this.findServerById(servers, serverId);
    if (!server) throw new Error(`Server ${serverId} not found`);

    // 4. Recherche de l'endpoint
    const endpoints = await server.getChildren('hasBmsEndpoint');
    const endpoint = this.findEndpointByName(endpoints, endpointName);
    if (!endpoint) throw new Error(`Endpoint ${endpointName} not found`);

    // 5. Calcul de la période
    const { from, now } = this.calculateTimeRange(range);

    // 6. Récupération des données
    SpinalGraphService._addNode(endpoint);
    const timeseries = await spinalServiceTimeSeries().getOrCreateTimeSeries(endpoint.getId().get());
    const rawData = await this.getTimeSeriesValues(timeseries, from, now);
    
    // 7. Préparation des résultats sans .map()
    const result = {
      endpoint: endpointName,
      serverId,
      range,
      labels: [],
      datasets: [{
        label: endpointName,
        data: [],
        fill: false,
        borderColor: '#42A5F5',
        tension: 0.1
      }]
    };

    // Remplissage manuel des tableaux
    for (let i = 0; i < rawData.length; i++) {
      const item = rawData[i];
      try {
        result.labels.push(new Date(item.date).toISOString());
        result.datasets[0].data.push(Number(item.value));
      } catch (e) {
        console.warn('Invalid data point skipped', item);
      }
    }

    return result;

  } catch (error) {
    console.error('Error in getMetricsData:', error);
    return this.createEmptyResponse(endpointName, serverId, range);
  }
}

// Méthodes utilitaires

private findServerById(servers: any[], serverId: string): any | null {
  for (const server of servers) {
    if (server.getId().get() === serverId) return server;
  }
  return null;
}

private findEndpointByName(endpoints: any[], name: string): any | null {
  for (const endpoint of endpoints) {
    if (endpoint.getName().get() === name) return endpoint;
  }
  return null;
}

private calculateTimeRange(range: string): { from: number; now: number } {
  const now = Date.now();
  let from = now;
  
  switch (range) {
    case '1h': from = now - 3600 * 1000; break;
    case '1d': from = now - 86400 * 1000; break;
    case '1w': from = now - 604800 * 1000; break;
  }
  
  return { from, now };
}

private async getTimeSeriesValues(timeseries: any, from: number, to: number): Promise<Array<{date: number, value: number}>> {
  try {
    // Essayer différentes méthodes de récupération
    if (typeof timeseries.getFromIntervalTime === 'function') {
      const data = await timeseries.getFromIntervalTime(from, to);
      return Array.isArray(data) ? data : [];
    }

    if (typeof timeseries.getData === 'function') {
      const allData = await timeseries.getData();
      const result = [];
      for (const item of allData) {
        if (item.date >= from && item.date <= to) {
          result.push(item);
        }
      }
      return result;
    }

    return [];
  } catch (error) {
    console.error('Error getting time series values:', error);
    return [];
  }
}

private createEmptyResponse(endpointName: string, serverId: string, range: string) {
  return {
    endpoint: endpointName,
    serverId,
    range,
    labels: [],
    datasets: [{
      label: endpointName,
      data: [],
      fill: false,
      borderColor: '#42A5F5',
      tension: 0.1
    }]
  };
}


  
}