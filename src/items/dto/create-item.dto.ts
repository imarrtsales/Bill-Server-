import { TrackingFieldsDto } from '../../common/dto/tracking-fields.dto.js';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsUUID, Matches, IsIn, IsNumber, IsOptional, IsString, Max, Min, MaxLength, ValidateNested } from 'class-validator';

/** One batch of the item: its number and its stock. */
export class ItemBatchDto {
  @IsOptional() @IsUUID() id?: string;
  @IsString() @MaxLength(100) @Matches(/S/, {message:'Batch no is required'}) batchNo: string;
  @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) stockQty: number;
}

export class CreateItemDto extends TrackingFieldsDto {
  @IsString()
  @MaxLength(150)
  @Matches(/\S/, {message:'Name is required'})
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  sku?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  hsnSac?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  unit?: string;

  @IsNumber()
  @Min(0)
  salePrice: number;

  @IsOptional()
  @IsIn(['WITHOUT_TAX', 'WITH_TAX'])
  salePriceTaxMode?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  saleDiscount?: number;

  @IsOptional()
  @IsIn(['PERCENTAGE', 'AMOUNT'])
  saleDiscountType?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  wholesalePrice?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  purchasePrice?: number;

  @IsOptional()
  @IsIn(['WITHOUT_TAX', 'WITH_TAX'])
  purchasePriceTaxMode?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stockQty?: number;

  /** When given, the item's batches become exactly this list and its stock is their total. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => ItemBatchDto)
  batches?: ItemBatchDto[];
}
