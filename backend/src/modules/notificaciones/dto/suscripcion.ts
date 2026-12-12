import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';

const BASE64_URL = /^[A-Za-z0-9_-]+={0,2}$/;

class LlavesDto {
  @Matches(BASE64_URL)
  @MaxLength(200)
  p256dh: string;

  @Matches(BASE64_URL)
  @MaxLength(100)
  auth: string;
}

export class EndpointDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  endpoint: string;
}

// La forma de PushSubscription.toJSON() del navegador
export class SuscripcionDto extends EndpointDto {
  @IsObject()
  @ValidateNested()
  @Type(() => LlavesDto)
  keys: LlavesDto;

  // El navegador lo envía casi siempre en null; no se usa
  @IsOptional()
  @IsNumber()
  expirationTime?: number | null;
}
