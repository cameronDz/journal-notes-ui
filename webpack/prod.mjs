import HtmlWebPackPlugin from "html-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import TerserPlugin from "terser-webpack-plugin";
import { merge } from "webpack-merge";
import common, { scssRule } from "./common.mjs";

process.env.NODE_ENV = "production";

const prod = {
  mode: "production",
  module: { rules: [scssRule(MiniCssExtractPlugin.loader)] },
  // webpack's built-in minifier broke React 17 at runtime. It passes the smoke
  // test since 5.114.5, but switching changes the production bundle.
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
