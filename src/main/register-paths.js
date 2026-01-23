const path = require('path');
const tsConfigPaths = require('tsconfig-paths');

tsConfigPaths.register({
  baseUrl: path.join(__dirname, '../..'),
  paths: {
    '@shared/*': ['dist/main/shared/*']
  }
});