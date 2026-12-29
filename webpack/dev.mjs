import { merge } from "webpack-merge";
import webpack from "webpack";
import HtmlWebPackPlugin from "html-webpack-plugin";
import { resolve } from "node:path";
import common, { scssRule } from "./common.mjs";

const dev = {
  devServer: {
    static: { publicPath: resolve(import.meta.dirname, "..", "./dist") },
    hot: true,
  },
  devtool: "inline-source-map",
  mode: "development",
  module: { rules: [scssRule("style-loader")] },
  output: { publicPath: "/" },
  plugins: [
    new webpack.HotModuleReplacementPlugin(),
    new HtmlWebPackPlugin({
      filename: "./index.html",
      template: "./src/index.html",
      inject: "body",
      publicPath: "/",
    }),
  ],
};

export default merge(common, dev);
