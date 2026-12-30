import CopyWebpackPlugin from "copy-webpack-plugin";
import { resolve } from "node:path";

// `*.module.scss` files are CSS modules with locally scoped class names,
// imported as `import styles from "./x.module.scss"`. Dev passes
// "style-loader" (injects <style> tags); prod passes
// MiniCssExtractPlugin.loader (writes bundle.css).
const scssRule = (firstLoader) => ({
  test: /\.scss$/,
  use: [
    firstLoader,
    {
      loader: "css-loader",
      options: {
        modules: {
          auto: true,
          exportLocalsConvention: "as-is",
          localIdentName: "[name]__[local]--[hash:base64:5]",
          namedExport: false,
        },
      },
    },
    "sass-loader",
  ],
});

const common = {
  entry: "./src/index.tsx",
  module: {
    rules: [
      {
        exclude: /node_module/,
        test: /\.(js|jsx|ts|tsx)$/,
        use: {
          loader: "babel-loader",
        },
      },
    ],
  },
  output: {
    filename: "bundle.js",
    path: resolve(import.meta.dirname, "..", "dist"),
    clean: true,
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {
          from: resolve(import.meta.dirname, "..", "./src/assets/favicon.ico"),
          to: "favicon.ico",
        },
      ],
    }),
  ],
  resolve: {
    extensions: ["*", ".js", ".jsx", ".ts", ".tsx"],
  },
};

export { scssRule };
export default common;
