/**
 * HTTP Server Settings
 * (sails.config.http)
 *
 * Configuration for the underlying HTTP server in Sails.
 * (for additional recommended settings, see `config/env/production.js`)
 *
 * For more information on configuration, check out:
 * https://sailsjs.com/config/http
 */

const path = require('path')
const serveStatic = require('serve-static')
const sails = require('sails')

module.exports.http = {
  /**
   *
   * Sails/Express middleware to run for every HTTP request.
   * (Only applies to HTTP requests -- not virtual WebSocket requests.)
   *
   * https://sailsjs.com/documentation/concepts/middleware
   *
   */

  middleware: {
    /**
     *
     * The order in which middleware should be run for HTTP requests.
     * (This Sails app's routes are handled by the "router" middleware below.)
     *
     */
    // order: [
    //   'cookieParser',
    //   'session',
    //   'bodyParser',
    //   'compress',
    //   'poweredBy',
    //   'router',
    //   'www',
    //   'favicon',
    // ],
    /**
     *
     * The body parser that will handle incoming multipart HTTP requests.
     *
     * https://sailsjs.com/config/http#?customizing-the-body-parser
     *
     */
    // bodyParser: (function _configureBodyParser(){
    //   var skipper = require('skipper');
    //   var middlewareFn = skipper({ strict: true });
    //   return middlewareFn;
    // })(),

    poweredBy: false,

    www(req, res, next) {
      const requestPath = req.path || req.url.split('?')[0]
      const isPwaMetadata = requestPath === '/manifest.json' || requestPath === '/sw.js'

      const middleware = serveStatic(sails.config.paths.public, {
        maxAge: isPwaMetadata ? 0 : sails.config.http.cache,
        immutable: req.url.startsWith('/assets/'),
        setHeaders(response, filePath) {
          const filename = path.basename(filePath)
          if (filename === 'manifest.json') {
            response.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
            response.setHeader('Cache-Control', 'no-cache')
          } else if (filename === 'sw.js') {
            response.setHeader('Cache-Control', 'no-cache')
          }
        },
      })

      return middleware(req, res, next)
    },
  },
};
