import { NextFunction, Response } from 'express';
import { TypedRequest } from '../../utils/typed-request.interface';
import { StatsQueryDTO } from './stats.dto';
import statsService from './stats.service';

export const academy = async (req: TypedRequest<any, StatsQueryDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await statsService.academy(req.query));
  } catch (err) { next(err); }
};
