// =====================================================================
// TypedRequest
// Request di Express con i tipi di body (T), query (Q) e params (P):
// così nei controller req.body e req.query hanno il tipo del DTO.
// =====================================================================
import { Request } from 'express';
import { ParamsDictionary } from 'express-serve-static-core';
import { ParsedQs } from 'qs';

export interface TypedRequest<T = any, Q = ParsedQs, P = ParamsDictionary>
  extends Request<P, any, T, Q> {}

export { ParsedQs, ParamsDictionary };
