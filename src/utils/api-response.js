class ApiResponse {
    constructor(statescode, message, data = 'success') {
        this.statescode = statescode
        this.message = message
        this.data = data
        this.success = statescode < 400
    }
}

export { ApiResponse }