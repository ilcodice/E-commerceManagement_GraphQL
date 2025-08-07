const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
  GraphQLNonNull,
  GraphQLSchema,
} = require("graphql");

const Product = require("../models/Product");
const Order = require("../models/Order");

// Product GraphQL Type
const ProductType = new GraphQLObjectType({
  name: "Product",
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    price: { type: GraphQLFloat },
    description: { type: GraphQLString },
  }),
});

// Order GraphQL Type
const OrderType = new GraphQLObjectType({
  name: "Order",
  fields: () => ({
    id: { type: GraphQLID },
    products: {
      type: new GraphQLList(ProductType),
      async resolve(parent) {
        return await Product.find({ _id: { $in: parent.products } });
      },
    },
    total: { type: GraphQLFloat },
    createdAt: { type: GraphQLString },
  }),
});

// Root Query
const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    getAllProducts: {
      type: new GraphQLList(ProductType),
      async resolve() {
        return await Product.find();
      },
    },
    getProductById: {
      type: ProductType,
      args: { id: { type: GraphQLID } },
      async resolve(_, args) {
        return await Product.findById(args.id);
      },
    },
    getAllOrders: {
      type: new GraphQLList(OrderType),
      async resolve() {
        return await Order.find();
      },
    },
    getOrderById: {
      type: OrderType,
      args: { id: { type: GraphQLID } },
      async resolve(_, args) {
        return await Order.findById(args.id);
      },
    },
  },
});

// Mutations
const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    createProduct: {
      type: ProductType,
      args: {
        name: { type: new GraphQLNonNull(GraphQLString) },
        price: { type: new GraphQLNonNull(GraphQLFloat) },
        description: { type: GraphQLString },
      },
      async resolve(_, args) {
        const product = new Product({
          name: args.name,
          price: args.price,
          description: args.description,
        });
        return await product.save();
      },
    },

    createOrder: {
      type: OrderType,
      args: {
        productIds: { type: new GraphQLNonNull(new GraphQLList(GraphQLID)) },
        total: { type: new GraphQLNonNull(GraphQLFloat) },
      },
      async resolve(_, args) {
        const order = new Order({
          products: args.productIds,
          total: args.total,
        });
        return await order.save();
      },
    },

    updateProduct: {
      type: ProductType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        name: { type: GraphQLString },
        price: { type: GraphQLFloat },
        description: { type: GraphQLString },
      },
      async resolve(_, args) {
        const updates = {};
        if (args.name !== undefined) updates.name = args.name;
        if (args.price !== undefined) updates.price = args.price;
        if (args.description !== undefined) updates.description = args.description;

        return await Product.findByIdAndUpdate(args.id, updates, { new: true });
      },
    },

    deleteProduct: {
      type: ProductType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      async resolve(_, args) {
        return await Product.findByIdAndRemove(args.id);
      },
    },

    updateOrder: {
      type: OrderType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        productIds: { type: new GraphQLList(GraphQLID) },
        total: { type: GraphQLFloat },
      },
      async resolve(_, args) {
        const updates = {};
        if (args.productIds) updates.products = args.productIds;
        if (args.total !== undefined) updates.total = args.total;

        return await Order.findByIdAndUpdate(args.id, updates, { new: true });
      },
    },

    deleteOrder: {
      type: OrderType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      async resolve(_, args) {
        return await Order.findByIdAndRemove(args.id);
      },
    },
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
