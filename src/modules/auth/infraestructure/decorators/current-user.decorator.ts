import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../domain/interfaces/jwt-payload.interface';

export const CurrentUser = createParamDecorator(
	(data: keyof JwtPayload | undefined, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest<{ user?: JwtPayload }>();
		const user = request.user;

		if (!user) {
			return undefined;
		}

		if (!data) {
			return user;
		}

		return user[data];
	},
);
