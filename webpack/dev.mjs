import { merge } from "webpack-merge";
import HtmlWebPackPlugin from "html-webpack-plugin";
import common, { scssRule } from "./common.mjs";

const dev = {
  devServer: {
    // Serve only the in-memory build. (The old `static.publicPath` held a
    // file path, so webpack-dev-server 4 mounted the missing `public/` folder
    // at a URL nobody requests; Express 5 rejects that path.)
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
