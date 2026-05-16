/**
 * Конфигурация REST API Uya Platform.
 * При деплое задайте window.UYA_API_BASE до загрузки api.js
 */
(function (global) {
  var origin = global.location ? global.location.origin : '';
  var isLocalFile = global.location && global.location.protocol === 'file:';

  var defaultBase = isLocalFile ? 'http://127.0.0.1:8000' : origin;
  var useApi = global.UYA_USE_API;
  if (useApi === undefined) useApi = true;

  global.UYA_VERSION = global.UYA_VERSION || '2.3.0';

  global.UYA_API_CONFIG = {
    /** Базовый URL API (без завершающего слэша) */
    baseUrl: global.UYA_API_BASE || defaultBase,
    apiPrefix: '/api/v1',
    /** Использовать API вместо seed JSON и localStorage */
    useApi: useApi !== false && String(useApi) !== 'false',
    /** Ключи localStorage для JWT */
    tokenKey: 'uya_access_token',
    refreshKey: 'uya_refresh_token',
  };
})(typeof window !== 'undefined' ? window : this);
