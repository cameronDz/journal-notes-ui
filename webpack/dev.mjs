import { merge } from "webpack-merge";
import common, { htmlPlugin, scssRule } from "./common.mjs";

const dev = {
  devServer: {
    static: false,
    hot: true,
  },
  devtool: "inline-source-map",
  mode: "development",
  module: { rules: [scssRule("style-loader")] },
  output: { publicPath: "/" },
  plugins: [htmlPlugin({ publicPath: "/" })],
};

export default merge(common, dev);
