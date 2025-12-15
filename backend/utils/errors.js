import { StatusCodes } from "http-status-codes";

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = StatusCodes.NOT_FOUND;
  }
}

export class NoContentError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NoContentError';
    this.statusCode = StatusCodes.NO_CONTENT;
  }
}

export class EmptyResponse extends Error {
  constructor(message) {
    super(message);
    this.name = 'EmptyResponse';
    this.statusCode = StatusCodes.NO_CONTENT;
  }
}

export class UnauthorizedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UnauthorizedError';
    this.statusCode = StatusCodes.UNAUTHORIZED;
  }
}


export class ItemAlreadyExist extends Error {
  constructor(message) {
    super(message);
    this.name = 'ItemAlreadyExist';
    this.statusCode = StatusCodes.CONFLICT;
  }
}

export class OpinionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'OpinionError';
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}

export class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}