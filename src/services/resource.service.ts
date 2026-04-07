import { Model, SortOrder, Document } from 'mongoose';
import { parseFilter } from './parseFilter.service';
import { FilterModel } from 'src/models/filter.schema';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ResourceService<T extends Document, C, U> {
  constructor(protected readonly mongoModel: Model<T>) {}

  async create(data: C, session?: any) {
    if (session) {
      const document = new this.mongoModel(data);
      await document.save({ session });
      return document;
    }

    return await this.mongoModel.create(data);
  }

  async update(id: string, data: U, fields?: string, session?: any) {
    return await this.mongoModel.findByIdAndUpdate(id, data, {
      new: true,
      session,
      select: fields,
    });
  }

  async delete(id: string) {
    const deletedData = await this.mongoModel.findByIdAndDelete(id);
    return {
      message: deletedData
        ? 'Silme işlemi başarılı.'
        : `${id} sahip değer bulunamadı.`,
    };
  }

  async find(query: any, populateOptions?: any[]): Promise<T[]> {
    let mongoQuery = this.mongoModel.find(query);

    if (populateOptions && populateOptions.length > 0) {
      for (const populateOption of populateOptions) {
        mongoQuery = mongoQuery.populate(populateOption);
      }
    }

    return await mongoQuery.exec();
  }

  async findByID(id: string, projection?: any, populateOptions?: any[]) {
    let query = this.mongoModel.findById(id);

    if (projection) {
      query = query.select(projection);
    }

    if (populateOptions && populateOptions.length > 0) {
      for (const populateOption of populateOptions) {
        query = query.populate(populateOption);
      }
    }

    return await query.exec();
  }

  async findAll(populateOptions?: any[]): Promise<T[]> {
    let query = this.mongoModel.find();

    if (populateOptions && populateOptions.length > 0) {
      for (const populateOption of populateOptions) {
        query = query.populate(populateOption);
      }
    }

    return await query.exec();
  }

  async findOne(
    query: any,
    projection: any = {},
    populateOptions?: any[],
  ): Promise<T | null> {
    let queryBuilder = this.mongoModel.findOne(query, projection);

    if (populateOptions && populateOptions.length > 0) {
      for (const populateOption of populateOptions) {
        queryBuilder = queryBuilder.populate(populateOption);
      }
    }

    return await queryBuilder.exec();
  }

  async list(query?: FilterModel): Promise<{
    data: any[];
    pageOptions: {
      page?: number;
      limit?: number;
      total?: number;
      totalPage?: number;
    };
  }> {
    const data = await this.mongoModel
      .find(parseFilter(query.filter))
      .skip(query.page * query.size)
      .limit(query.size)
      .lean();

    const pageOptions: Partial<{
      page?: number;
      limit?: number;
      total?: number;
      totalPage?: number;
    }> = {
      page: query.page,
      limit: query.size,
    };
    if (query.count) {
      const dataCount = await this.mongoModel
        .countDocuments(parseFilter(query.filter))
        .exec();
      pageOptions.total = dataCount;
      pageOptions.totalPage = dataCount / query.size;
    }
    return { data: data, pageOptions: pageOptions };
  }

  async paginate(
    page: number = 1,
    limit: number = 10,
    query: any = {},
    populateOptions?: any[],
    sortOrder: SortOrder = -1,
    projection?: any,
  ) {
    try {
      const validatedPage = Math.max(page, 1);
      const validatedLimit = Math.max(limit, 1);
      const skip = (validatedPage - 1) * validatedLimit;

      const totalCount = await this.mongoModel.countDocuments(query);

      const sortOptions = { createdAt: sortOrder };

      let queryBuilder = this.mongoModel
        .find(query, projection)
        .sort(sortOptions)
        .skip(skip)
        .limit(validatedLimit);

      if (populateOptions && populateOptions.length > 0) {
        for (const populateOption of populateOptions) {
          queryBuilder = queryBuilder.populate(populateOption);
        }
      }

      const data = await queryBuilder.exec();

      const totalPages = Math.ceil(totalCount / validatedLimit);

      return {
        data,
        totalPages,
        currentPage: validatedPage,
        totalCount,
      };
    } catch (error) {
      throw new Error('Pagination error: ' + error.message);
    }
  }
}
