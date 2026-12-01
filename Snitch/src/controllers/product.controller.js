import productModel from "../models/product.model.js";
import { uploadFileToImageKit } from "../services/storage.service.js";

export const createProduct = async (req, res) => {

    console.log(req.body);
    console.log(req.files);


    const { title, description, price:{amount, currency}, sizes } = req.body;

    const filesURLS = [];

    for(let i = 0; i < req.files.length; i++){

        const res = await uploadFileToImageKit({
            buffer: req.files[i].buffer,
            fileName: req.files[i].originalname 
        })

        filesURLS.push(res.url);
    }

    console.log(filesURLS);

    const product = await productModel.create({
        title,
        description,
        price: {
            amount,
            currency
        },
        sizes,
        images: filesURLS,
        seller: req.user.userId
    })

    return res.status(201).json({
        message: "Product created succesfully",
        data: {
            product
        }
    })
}

export const listProducts = async (req,res) => {

    const products = await productModel.find({published: true});

    return res.status(200).json({
        message: "Product fetched succesfully",
        data: {
            products
        }
    })

}

export const listAllProducts = async (req, res) => {
    
    const allproducts = await productModel.find({});

    return res.status(200).json({
        message: "All Products fetched succesfully",
        data: {
            allproducts
        }
    })
}

export const publishProduct = async (req,res) => {

    const { id } = req.params;

    const product = productModel.findById(id);

    if(!product){
        return res.status(404).json({
            message: "Product not found"
        })
    }

    await productModel.findByIdAndUpdate(id, {
        published: true
    });

    return res.status(200).json({
        message: "Product published succesfully"
    })


};

export const unpublishProduct = async (req,res) => {

    const { id } = req.params;

    const product = await productModel.findById(id);

    if(!product){
        return res.status(404).json({
            message: "product not found"
        })
    }

    await productModel.findByIdAndUpdate(id, {
        published: false
    })

    return res.status(200).json({
        message: "Product unpublished succesfully"
    })

}