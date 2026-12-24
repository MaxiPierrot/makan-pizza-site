const { PREVIEW } = require("../lib/blog");
module.exports = { eleventyComputed: { permalink: () => (PREVIEW ? "/apercu-google.html" : false) } };
