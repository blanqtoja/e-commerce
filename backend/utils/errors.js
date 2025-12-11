import { StatusCodes } from "http-status-codes";

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = StatusCodes.NOT_FOUND;
  }
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}

export class NoContentError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NoContentError';
    this.statusCode = StatusCodes.NO_CONTENT;
  }
}
