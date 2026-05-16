/**
 * REST-клиент Uya Platform (Django + DRF + JWT).
 */
(function (global) {
  var cfg = global.UYA_API_CONFIG || { baseUrl: 'http://127.0.0.1:8000', apiPrefix: '/api/v1' };

  function url(path, query) {
    var base = String(cfg.baseUrl || '').replace(/\/$/, '');
    var prefix = (cfg.apiPrefix || '/api/v1').replace(/\/$/, '');
    var tail = path.indexOf('/') === 0 ? path : '/' + path;
    var u = base + prefix + tail;
    if (query && typeof query === 'object') {
      var parts = [];
      Object.keys(query).forEach(function (k) {
        if (query[k] !== undefined && query[k] !== null && query[k] !== '') {
          parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(query[k]));
        }
      });
      if (parts.length) u += (u.indexOf('?') >= 0 ? '&' : '?') + parts.join('&');
    }
    return u;
  }

  function getToken() {
    try {
      return localStorage.getItem(cfg.tokenKey || 'uya_access_token');
    } catch (e) {
      return null;
    }
  }

  function setTokens(access, refresh) {
    try {
      if (access) localStorage.setItem(cfg.tokenKey || 'uya_access_token', access);
      if (refresh) localStorage.setItem(cfg.refreshKey || 'uya_refresh_token', refresh);
    } catch (e) {}
  }

  function clearTokens() {
    try {
      localStorage.removeItem(cfg.tokenKey || 'uya_access_token');
      localStorage.removeItem(cfg.refreshKey || 'uya_refresh_token');
    } catch (e) {}
  }

  function request(method, path, body, query, opts) {
    opts = opts || {};
    var headers = { Accept: 'application/json' };
    if (body !== undefined && body !== null && method !== 'GET' && method !== 'DELETE') {
      headers['Content-Type'] = 'application/json';
    }
    var token = getToken();
    if (token && !opts.noAuth) headers.Authorization = 'Bearer ' + token;

    return fetch(url(path, query), {
      method: method,
      headers: headers,
      body:
        body !== undefined && body !== null && method !== 'GET' && method !== 'DELETE'
          ? JSON.stringify(body)
          : undefined,
      credentials: 'omit',
    }).then(function (res) {
      if (res.status === 204) return null;
      return res.json().then(function (data) {
        if (!res.ok) {
          var detail = data.detail;
          if (typeof detail === 'object') detail = JSON.stringify(detail);
          var err = new Error(detail || data.error || 'API error ' + res.status);
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  var UyaApi = {
    config: cfg,
    getToken: getToken,
    setTokens: setTokens,
    clearTokens: clearTokens,
    isEnabled: function () {
      return cfg.useApi !== false && String(cfg.useApi) !== 'false';
    },

    health: function () {
      return request('GET', '/health/');
    },
    stats: function () {
      return request('GET', '/stats/');
    },

    login: function (email, password) {
      return request('POST', '/auth/login/', { email: email, password: password }, null, { noAuth: true }).then(
        function (data) {
          setTokens(data.access, data.refresh);
          return data;
        }
      );
    },

    register: function (payload) {
      return request('POST', '/auth/register/', payload, null, { noAuth: true });
    },

    registerAndLogin: function (payload) {
      var self = this;
      return self.register(payload).then(function () {
        return self.login(payload.email, payload.password);
      });
    },

    refresh: function () {
      var refresh;
      try {
        refresh = localStorage.getItem(cfg.refreshKey || 'uya_refresh_token');
      } catch (e) {}
      if (!refresh) return Promise.reject(new Error('No refresh token'));
      return request('POST', '/auth/refresh/', { refresh: refresh }, null, { noAuth: true }).then(function (data) {
        setTokens(data.access, refresh);
        return data;
      });
    },

    profile: function () {
      return request('GET', '/auth/profile/');
    },
    updateProfile: function (data) {
      return request('PATCH', '/auth/profile/', data);
    },
    changePassword: function (oldPassword, newPassword) {
      return request('POST', '/auth/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });
    },

    listings: function (params) {
      return request('GET', '/listings/', null, params);
    },
    listing: function (id) {
      return request('GET', '/listings/' + id + '/');
    },
    featured: function (limit) {
      return request('GET', '/listings/featured/', null, { limit: limit || 8 });
    },
    myListings: function (params) {
      return request('GET', '/listings/mine/', null, params || { page_size: 100 });
    },
    createListing: function (data) {
      return request('POST', '/listings/', data);
    },
    updateListing: function (id, data) {
      return request('PATCH', '/listings/' + id + '/', data);
    },
    deleteListing: function (id) {
      return request('DELETE', '/listings/' + id + '/');
    },
    mapMarkers: function (params) {
      return request('GET', '/listings/map-markers/', null, params);
    },

    regions: function () {
      return request('GET', '/geo/regions/');
    },

    favorites: function () {
      return request('GET', '/favorites/', null, { page_size: 100 });
    },
    toggleFavorite: function (listingId) {
      return request('POST', '/favorites/toggle/', { listing_id: listingId });
    },

    notifications: function () {
      return request('GET', '/notifications/', null, { page_size: 50 });
    },
    readNotification: function (id) {
      return request('POST', '/notifications/' + id + '/read/');
    },
    readAllNotifications: function () {
      return request('POST', '/notifications/read_all/');
    },

    conversations: function () {
      return request('GET', '/messages/', null, { page_size: 50 });
    },
    conversationMessages: function (id) {
      return request('GET', '/messages/' + id + '/messages/');
    },
    sendMessage: function (conversationId, body) {
      return request('POST', '/messages/' + conversationId + '/messages/', { body: body });
    },
    startConversation: function (listingId, message) {
      return request('POST', '/messages/', { listing_id: listingId, message: message });
    },
  };

  global.UyaApi = UyaApi;
})(typeof window !== 'undefined' ? window : this);
