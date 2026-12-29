import HtmlWebPackPlugin from "html-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import TerserPlugin from "terser-webpack-plugin";
import { merge } from "webpack-merge";
import common, { scssRule } from "./common.mjs";

// Set NODE_ENV for GitHub Pages deployment. Imports are hoisted, so this runs
// after the modules above have loaded (as it did in the old Babel-compiled
// config) and before webpack compiles.
process.env.NODE_ENV = "production";

const prod = {
  mode: "production",
  module: { rules: [scssRule(MiniCssExtractPlugin.loader)] },
  // webpack 5.114's built-in minifier (minimizer-webpack-plugin) broke React 17
  // at runtime ("Cannot read properties of null (reading 'element')"), so use
  // Terser. Rechecked 2026-12-29 (React 18, webpack 5.114.5): the default now
  // passes the smoke test and is 10 KiB smaller, but switching changes the
  // production bundle, so it belongs in its own change.
  optimization: { minimizer: [new TerserPlugin()] },
  output: { publicPath: "/journal-notes-ui/" },
  plugins: [
    new MiniCssExtractPlugin({ filename: "bundle.css" }),
    new HtmlWebPackPlugin({
      filename: "./index.html",
      inject: "body",
      publicPath: "/journal-notes-ui/",
      template: "./src/index.html",
    }),
  ],
};

export default merge(common, prod);
