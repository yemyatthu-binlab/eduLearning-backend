import { Request, Response, NextFunction } from "express";

type AsyncHandler<T = Request> = (
  req: T,
  res: Response,
  next: NextFunction
) => Promise<any>;

export const catchAsyncErrors = <T extends Request>(
  theFunction: AsyncHandler<T>
) => {
  return (req: T, res: Response, next: NextFunction) => {
    Promise.resolve(theFunction(req, res, next)).catch(next);
  };
};
