import { merge } from "webpack-merge";
import HtmlWebPackPlugin from "html-webpack-plugin";
import common, { scssRule } from "./common.mjs";

const dev = {
  devServer: {
    static: false,
    hot: true,
  },
  devtool: "inline-source-map",
  mode: "development",
  module: { rules: [scssRule("style-loader")] },
  output: { publicPath: "/" },
  plugins: [
    new HtmlWebPackPlugin({
      filename: "./index.html",
      template: "./src/index.html",
      inject: "body",
      publicPath: "/",
    }),
  ],
};

export default merge(common, dev);
