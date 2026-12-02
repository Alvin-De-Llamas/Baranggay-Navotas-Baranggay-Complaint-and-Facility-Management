// Throw this anywhere. The error handler turns it into  { message, errors, code }  with the right status.
//   throw new HttpError(400, "Please fix the highlighted fields.", { email: "Invalid email." })
export class HttpError extends Error {
  constructor(status, message, errors = {}, code) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.code = code;
  }
}
