console.log('ENV USER_SERVICE_URL=', process.env.USER_SERVICE_URL || '<unset>');
console.log(require('../config/gatewayConfig').services);
