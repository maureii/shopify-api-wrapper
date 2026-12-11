export const PRODUCT_SET_MUTATION = `
  mutation createProductAsynchronous($productSet: ProductSetInput!, $synchronous: Boolean!) {
    productSet(synchronous: $synchronous, input: $productSet) {
      product {
        id
      }
      productSetOperation {
        id
        status
        userErrors {
          code
          field
          message
        }
      }
      userErrors {
        code
        field
        message
      }
    }
  }
`;

/*
  Example JSON Format: 
  {"productSet":{"title":"Samsung Refrigerator","vendor":"Samsung","productType":"Refrigerator","handle":"samsung-refrigerator"},"synchronous":true}
  {"productSet":{"title":"LG Washing Machine","vendor":"LG","productType":"Washing Machine","handle":"lg-washing-machine"},"synchronous":true}
  {"productSet":{"title":"Sharp Air Conditioner","vendor":"Sharp","productType":"Air Conditioner","handle":"sharp-air-conditioner"},"synchronous":true}
*/

