// CommonJS has no import.meta, which react-router reads in one file.
module.exports = ({ types }) => ({
  visitor: {
    MetaProperty(path) {
      if (path.node.meta.name === "import") {
        path.replaceWith(types.objectExpression([]));
      }
    },
  },
});
