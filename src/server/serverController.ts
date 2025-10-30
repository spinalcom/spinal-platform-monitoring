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
  Body,
  Controller,
  Delete,
  Get,
  Path,
  Post,
  Put,
  Query,
  Route,
  Security,
  SuccessResponse,
} from 'tsoa';
import {
  IServer,
  IServerCreationParams,
  IServerUpdateParams
} from './server.model'
import { ServerService } from './serverServices';
import { log } from 'console';

@Route('servers')
export class ServersController extends Controller {
  @Security('jwt')
  @SuccessResponse('201', 'Created') // Custom success response
  @Post()
  public async createServer(
    @Body() requestBody: any
  ): Promise<IServer> {
    let server = new ServerService().createServer(requestBody);
    this.setStatus(201); // set return status 201rt
    return server;
  }

  @Security('jwt')
  @Get()
  public async getServers(): Promise<IServer[]> {
    this.setStatus(201); // set return status 201
    return new ServerService().getServers();
  }

  @Security('jwt')
  @Get('{serverId}')
  public async getServer(@Path() serverId: string,
  ): Promise<IServer> {
    this.setStatus(201); // set return status 201
    return new ServerService().getServer(serverId);
  }

  public async updatePlateform(
    @Path() serverId: string,
    @Body() requestBody: any
  ): Promise<IServer> {
    return new ServerService().updateServer(serverId, requestBody);
  }

  @Security('jwt')
  @Delete('{serverId}')
  public async deleteServer(
    @Path() serverId: string,
  ): Promise<void> {
    return new ServerService().deleteServer(serverId);
  }



  @SuccessResponse('201', 'Created') // Custom success response
  @Post('pushDataServer')
  public async pushDataServer(
    @Body() requestBody: any
  ): Promise<any> {
    this.setStatus(201); // set return status 201rt
    return new ServerService().pushDataServer(requestBody)
  }

  // ✅ NOUVEAU ENDPOINT
 
  @Get('{serverId}/pushDataServer')
  public async getPushDataServer(
    @Path() serverId: string
  ): Promise<any> {
    this.setStatus(200);
    return new ServerService().getPushDataServer(serverId);
  }
}



@Route('metrics')
export class MetricsController extends Controller {
  /**
   * Récupère les valeurs time series pour une métrique d'un serveur.
   * @param serverId L'identifiant du serveur cible
   * @param endpointName Le nom de la métrique (cpuUsage, ramUsage...)
   * @param range Période temporelle à extraire ('1h', '1d', '1w')
   */
  @SuccessResponse('200', 'OK')
  @Get('{serverId}/{endpointName}')
  public async getMetricsData(
    @Path() serverId: string,
    @Path() endpointName: string,
    @Query() range: string = '1h'
  ): Promise<{ labels: string[], values: number[] }> {
    const data = await new ServerService().getMetricsData(serverId, endpointName, range);
    console.log(`Data for:`, data);
    return {
      labels: data.labels?.map(d => new Date(d).toLocaleString()),
      values: data.datasets[0].data?.map(d => d)
    };
  }
}
