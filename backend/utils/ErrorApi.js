//Archivo de error con código HTTP por si falla algo
//Depende del middleware, ya que eso especifica el error
//Pero esta es la estructura que permite que aparezca el mensaje de error

class ErrorApi extends Error{
    constructor(status, mensaje){
        super(mensaje);
        this.status = status;
    }
}
module.exports = ErrorApi;