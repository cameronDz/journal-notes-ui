// Set NODE_ENV for GitHub Pages deployment
import HtmlWebPackPlugin from "html-webpack-plugin";
import TerserPlugin from "terser-webpack-plugin";
process.env.NODE_ENV = "production";

import merge from "webpack-merge";
import common from "./common.babel";

const prod = {
  mode: "production",
  // webpack 5.114's built-in minifier breaks React 17 at runtime
  // ("Cannot read properties of null (reading 'element')"), so use Terser.
  optimization: { minimizer: [new TerserPlugin()] },
  output: { publicPath: "/journal-notes-ui/" },
  plugins: [
    new HtmlWebPackPlugin({
      filename: "./index.html",
      inject: "body",
      publicPath: "/journal-notes-ui/",
      template: "./src/index.html",
    }),
  ],
};

module.exports = merge(common, prod);
