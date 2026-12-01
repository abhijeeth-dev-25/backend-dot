import ImageKit, {toFile} from '@imagekit/nodejs';
import config from '../config/config.js';


const client = new ImageKit({
  privateKey: config.IMAGEKIT_PRIVATE_KEY,
});

/**
 * @description Upload files to ImageKit
 * @param {Object} param0 
 * @property {Buffer} buffer - File buffer
 * @property {string} fileName - File name
 * @returns {Promise<Object>} - File details
 */
export const uploadFileToImageKit = async ({buffer, fileName}) => {

      const response = await client.files.upload({
           file: await toFile(buffer),
           fileName: fileName,
           folder: "snitch"
       });

       return response;
}