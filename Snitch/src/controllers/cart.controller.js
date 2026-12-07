import cartModel from "../models/cart.model";
import productModel from "../models/product.model";


export const addToCart = async (req, res) => {

    const { productId, quantity, size } = req.body;

    const product = await productModel.findById(productId);

    if(!product){
        return res.status(404).json({
            message: "Product not found"
        })
    }

    const selectedSize = product.sizes.find((s) => s.size === size);

    if(!selectedSize){
        return res.status(401).json({
            message: "Invalid size"
        })
    }

    if(selectedSize.quantity < quantity){
        return res.status(400).json({
            message: "Insufficient stock for the selected size"
        })
    }

    const cart = (await cartModel.findOne({ user: req.user.userId })) ?? await cartModel.create({ user: req.user.userId });

    const productInCart = cart.product.find(p => (p.product.toString() === productId) && (p.size === size));

    if(productInCart){

        if((productInCart.quantity + quantity) > selectedSize.stock){
            return res.status(400).json({
                message: "Insufficient stock"
            })
        } 

        await cartModel.updateOne(
            {
                user: req.user.userId,
                'products.product': productId,
                'products.size': size,
            },
            {
                $inc: {
                    "products.$.quantity": quantity
                }
            }
        )

        return res.status(200).json({
            message: "quantity updated in cart"
        })
    }

    await cartModel.create(
        {
            user: req.user.userId,
        },
        {
            $push: {
                products: {
                    product: productId,
                    size: size,
                    quantity: quantity,
                }
            }
        }
    )

    return res.status(200).json({
        message: "product added to cart"
    })
}

export const getCart = async (req, res) => {

    const cart = (await cartModel.findOne({ user: req.user.userId})) ?? await cartModel.create({
        user: req.user.userId
    })
    

    return res.status(200).json({
        message: "Cart retrieved successfully",
        data: {
            cart
        }
    })
}