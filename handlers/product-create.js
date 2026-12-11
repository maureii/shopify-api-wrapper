import { INVENTORY_LOCATIONS } from "../inventory-locations.js";

const products = [
  {
    product: {
      title: "TESTING Samsung 8.5kg Front Load Washing Machine",
      handle: "samsung-8-5kg-front-load-washing-machine",
      descriptionHtml: "<p>Samsung front load washing machine with an 8.5kg capacity.</p>",
      vendor: "Samsung",
      productType: "Washing Machine",
      status: "ACTIVE",
      tags: ["Samsung", "Washing Machine", "Front Load", "8.5kg"],
      redirectNewHandle: true,

      seo: {
        title: "Samsung 8.5kg Front Load Washing Machine",
        description: "Shop Samsung 8.5kg front load washing machines at Quality Appliance Plaza."
      },

      files: [
        {
          originalSource: "https://example.com/samsung-washing-machine.jpg",
          contentType: "IMAGE",
          filename: "samsung-washing-machine.jpg",
          alt: "Samsung 8.5kg front load washing machine"
        }
      ],

      metafields: [
        {
          namespace: "custom",
          key: "capacity_kg",
          type: "number_decimal",
          value: "8.5"
        }
      ]
    },

    variant: {
      price: "24995.00",
      compareAtPrice: "29995.00",
      sku: "WW85T",
      barcode: "8806090000000",
      taxable: true,
      inventoryPolicy: "DENY",
      requiresShipping: true,
      requiresComponents: false,

      cost: "18000.00",
      countryCodeOfOrigin: "KR",
      harmonizedSystemCode: "845011",

      weight: {
        value: 65,
        unit: "KILOGRAMS"
      },

      inventory: {
        tracked: true,
        quantity: 0
      },

      metafields: [
        {
          namespace: "custom",
          key: "model_number",
          type: "single_line_text_field",
          value: "WW85T"
        }
      ]
    }
  }
];

const generateJSONL = (products) => {
  return products.map(({ product, variant }) => {
    const productVariant = {
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      sku: variant.sku,
      barcode: variant.barcode,
      position: 1,
      taxable: variant.taxable,
      inventoryPolicy: variant.inventoryPolicy,
      requiresComponents: variant.requiresComponents,

      inventoryItem: {
        tracked: variant.inventory.tracked,
        requiresShipping: variant.requiresShipping,
        cost: variant.cost,
        countryCodeOfOrigin: variant.countryCodeOfOrigin,
        harmonizedSystemCode: variant.harmonizedSystemCode,
        measurement: {
          weight: variant.weight
        }
      },

      inventoryQuantities: variant.inventory.tracked
        ? INVENTORY_LOCATIONS.map((locationId) => ({
            locationId,
            name: "available",
            quantity: variant.inventory.quantity
          }))
        : [],

      metafields: variant.metafields,

      ...(product.files?.[0] && {
        file: product.files[0]
      }),

      optionValues: [
        {
          optionName: "Title",
          name: "Default Title"
        }
      ]
    };

    return JSON.stringify({
      productSet: {
        ...product,

        productOptions: [
          {
            name: "Title",
            position: 1,
            values: [
              {
                name: "Default Title"
              }
            ]
          }
        ],

        variants: [productVariant]
      },

      synchronous: true
    });
  }).join("\n");
};

const jsonl = generateJSONL(products);

const response = await fetch("http://localhost:6100/product/create", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify(jsonl)
});

const result = await response.json();

console.log("Status:", response.status);
console.log("Response:", result);