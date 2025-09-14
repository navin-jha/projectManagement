class ApiError extends Error {
    constructor(
        statesCode,
        message = "somthing went wrong!",
        error = [],
        stack = ''
    ) {
        super(message)
        this.statesCode = statesCode,
            this.message = message,
            this.error = error,
            this.data = null,
            this.sucess = false

        if (stack) {
            this.stack = stack
        } else {
            Error.captureStackTrace(this, this.constructor)
        }
    }
}

export { ApiError }