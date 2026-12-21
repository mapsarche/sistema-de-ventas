import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClienteDto {
  @IsNotEmpty()
  @IsString()
  nombre_completo!: string;

  @IsNotEmpty()
  @IsString()
  dni!: string;

  @IsOptional()
  @IsString()
  telefono?: string;
}