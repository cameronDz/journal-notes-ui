import CopyWebpackPlugin from "copy-webpack-plugin";
import { resolve } from "node:path";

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

const htmlPlugin = ({ publicPath, stylesheet = "" }) =>
  new CopyWebpackPlugin({
    patterns: [
      {
        from: resolve(import.meta.dirname, "..", "src/index.html"),
        to: "index.html",
        transform: (content) =>
          content
            .toString()
            .replace("%PUBLIC_PATH%", publicPath)
            .replace("%STYLESHEET%", stylesheet),
      },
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

export { htmlPlugin, scssRule };
export default common;
