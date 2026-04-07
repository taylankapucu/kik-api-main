import { BadRequestException } from '@nestjs/common';

export function parseFilter(filter: string): Record<string, any> {
  try {
    const tokens = filter.split(/ (and|or) /i).map((token) => token.trim());

    const operatorMap: Record<string, string> = {
      '>': '$gt',
      '<': '$lt',
      '>=': '$gte',
      '<=': '$lte',
      '=': '$eq',
    };

    const parseCondition = (expression: string): Record<string, any> => {
      const regex = /^(\w+)\s*(>=|<=|>|<|=)\s*(.+)$/;
      const match = expression.match(regex);

      if (!match) {
        throw new BadRequestException(
          `Invalid condition format: ${expression}`,
        );
      }

      const [, field, operator, value] = match;
      const mongoOperator = operatorMap[operator];

      const formattedValue = value.includes('*')
        ? { $regex: value.replace(/\*/g, '.*'), $options: 'i' }
        : isNaN(Number(value))
          ? value.replace(/'/g, '').trim()
          : Number(value);

      return { [field.trim()]: { [mongoOperator]: formattedValue } };
    };

    let queryTree: any[] = [];
    let currentOperator: 'and' | 'or' | null = null;

    tokens.forEach((token) => {
      if (token.toLowerCase() === 'and' || token.toLowerCase() === 'or') {
        currentOperator = token.toLowerCase() as 'and' | 'or';
      } else {
        const condition = parseCondition(token);

        if (!queryTree.length) {
          queryTree.push(condition);
        } else if (currentOperator) {
          const lastGroup = queryTree[queryTree.length - 1];

          if (currentOperator === 'and') {
            if (!lastGroup.$and) {
              queryTree = [{ $and: [lastGroup, condition] }];
            } else {
              lastGroup.$and.push(condition);
            }
          } else if (currentOperator === 'or') {
            if (!lastGroup.$or) {
              queryTree = [{ $or: [lastGroup, condition] }];
            } else {
              lastGroup.$or.push(condition);
            }
          }
        }
      }
    });

    return queryTree.length === 1 ? queryTree[0] : { $and: queryTree };
  } catch (error) {
    throw new BadRequestException('Invalid filter format');
  }
}
