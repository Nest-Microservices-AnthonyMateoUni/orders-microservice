import {
  Catch,
  RpcExceptionFilter,
  ArgumentsHost,
  // UnauthorizedException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';

@Catch(RpcException)
export class RpcCustomExceptionFilter
  implements RpcExceptionFilter<RpcException>
{
  catch(exception: RpcException, host: ArgumentsHost) {
    // console.log('Con permiso, voy pasando');
    // throw new UnauthorizedException('Que onda');
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const rpcError = exception.getError();

    if (
      typeof rpcError === 'object' &&
      rpcError !== null &&
      'status' in rpcError &&
      'message' in rpcError
    ) {
      const status = isNaN(
        Number((rpcError as { status: number | string }).status),
      )
        ? 400
        : Number((rpcError as { status: number | string }).status);

      return response.status(status).json(rpcError);
    }

    response.status(400).json({
      status: 400,
      message: rpcError,
    });
  }
}
