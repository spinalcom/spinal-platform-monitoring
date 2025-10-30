"use strict";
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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsController = exports.ServersController = void 0;
const tsoa_1 = require("tsoa");
const serverServices_1 = require("./serverServices");
let ServersController = (() => {
    let _classDecorators = [(0, tsoa_1.Route)('servers')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = tsoa_1.Controller;
    let _instanceExtraInitializers = [];
    let _createServer_decorators;
    let _getServers_decorators;
    let _getServer_decorators;
    let _deleteServer_decorators;
    let _pushDataServer_decorators;
    let _getPushDataServer_decorators;
    var ServersController = _classThis = class extends _classSuper {
        async createServer(requestBody) {
            let server = new serverServices_1.ServerService().createServer(requestBody);
            this.setStatus(201); // set return status 201rt
            return server;
        }
        async getServers() {
            this.setStatus(201); // set return status 201
            return new serverServices_1.ServerService().getServers();
        }
        async getServer(serverId) {
            this.setStatus(201); // set return status 201
            return new serverServices_1.ServerService().getServer(serverId);
        }
        async updatePlateform(serverId, requestBody) {
            return new serverServices_1.ServerService().updateServer(serverId, requestBody);
        }
        async deleteServer(serverId) {
            return new serverServices_1.ServerService().deleteServer(serverId);
        }
        async pushDataServer(requestBody) {
            this.setStatus(201); // set return status 201rt
            return new serverServices_1.ServerService().pushDataServer(requestBody);
        }
        // ✅ NOUVEAU ENDPOINT
        async getPushDataServer(serverId) {
            this.setStatus(200);
            return new serverServices_1.ServerService().getPushDataServer(serverId);
        }
        constructor() {
            super(...arguments);
            __runInitializers(this, _instanceExtraInitializers);
        }
    };
    __setFunctionName(_classThis, "ServersController");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        _createServer_decorators = [(0, tsoa_1.Security)('jwt'), (0, tsoa_1.SuccessResponse)('201', 'Created'), (0, tsoa_1.Post)()];
        _getServers_decorators = [(0, tsoa_1.Security)('jwt'), (0, tsoa_1.Get)()];
        _getServer_decorators = [(0, tsoa_1.Security)('jwt'), (0, tsoa_1.Get)('{serverId}')];
        _deleteServer_decorators = [(0, tsoa_1.Security)('jwt'), (0, tsoa_1.Delete)('{serverId}')];
        _pushDataServer_decorators = [(0, tsoa_1.SuccessResponse)('201', 'Created'), (0, tsoa_1.Post)('pushDataServer')];
        _getPushDataServer_decorators = [(0, tsoa_1.Get)('{serverId}/pushDataServer')];
        __esDecorate(_classThis, null, _createServer_decorators, { kind: "method", name: "createServer", static: false, private: false, access: { has: obj => "createServer" in obj, get: obj => obj.createServer }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getServers_decorators, { kind: "method", name: "getServers", static: false, private: false, access: { has: obj => "getServers" in obj, get: obj => obj.getServers }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getServer_decorators, { kind: "method", name: "getServer", static: false, private: false, access: { has: obj => "getServer" in obj, get: obj => obj.getServer }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _deleteServer_decorators, { kind: "method", name: "deleteServer", static: false, private: false, access: { has: obj => "deleteServer" in obj, get: obj => obj.deleteServer }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _pushDataServer_decorators, { kind: "method", name: "pushDataServer", static: false, private: false, access: { has: obj => "pushDataServer" in obj, get: obj => obj.pushDataServer }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getPushDataServer_decorators, { kind: "method", name: "getPushDataServer", static: false, private: false, access: { has: obj => "getPushDataServer" in obj, get: obj => obj.getPushDataServer }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ServersController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ServersController = _classThis;
})();
exports.ServersController = ServersController;
let MetricsController = (() => {
    let _classDecorators = [(0, tsoa_1.Route)('metrics')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = tsoa_1.Controller;
    let _instanceExtraInitializers = [];
    let _getMetricsData_decorators;
    var MetricsController = _classThis = class extends _classSuper {
        /**
         * Récupère les valeurs time series pour une métrique d'un serveur.
         * @param serverId L'identifiant du serveur cible
         * @param endpointName Le nom de la métrique (cpuUsage, ramUsage...)
         * @param range Période temporelle à extraire ('1h', '1d', '1w')
         */
        async getMetricsData(serverId, endpointName, range = '1h') {
            const data = await new serverServices_1.ServerService().getMetricsData(serverId, endpointName, range);
            console.log(`Data for:`, data);
            return {
                labels: data.labels?.map(d => new Date(d).toLocaleString()),
                values: data.datasets[0].data?.map(d => d)
            };
        }
        constructor() {
            super(...arguments);
            __runInitializers(this, _instanceExtraInitializers);
        }
    };
    __setFunctionName(_classThis, "MetricsController");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        _getMetricsData_decorators = [(0, tsoa_1.SuccessResponse)('200', 'OK'), (0, tsoa_1.Get)('{serverId}/{endpointName}')];
        __esDecorate(_classThis, null, _getMetricsData_decorators, { kind: "method", name: "getMetricsData", static: false, private: false, access: { has: obj => "getMetricsData" in obj, get: obj => obj.getMetricsData }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MetricsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MetricsController = _classThis;
})();
exports.MetricsController = MetricsController;
