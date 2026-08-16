import "dotenv/config";
import { connectDB } from "./config/db.js";
import mongoose from "mongoose";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const categories = [
  { key: "Fruits", name: "Fruits", icon: "https://images.pexels.com/photos/235294/pexels-photo-235294.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Grocery & Kitchen" },
  { key: "Vegetables", name: "Vegetables", icon: "https://images.pexels.com/photos/5744304/pexels-photo-5744304.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Grocery & Kitchen" },
  { key: "dairy&eggs", name: "Dairy & Eggs", icon: "https://images.pexels.com/photos/7118901/pexels-photo-7118901.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Grocery & Kitchen" },
  { key: "biscuites&cookies", name: "Biscuits & Cookies", icon: "https://images.pexels.com/photos/375904/pexels-photo-375904.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "Chocolates", name: "Chocolates", icon: "https://images.pexels.com/photos/8794078/pexels-photo-8794078.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "colddrinks", name: "Cold Drinks", icon: "https://images.pexels.com/photos/19354737/pexels-photo-19354737/free-photo-of-soda-cans-collection.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "frozenFood", name: "Frozen Food", icon: "https://images.pexels.com/photos/8272622/pexels-photo-8272622.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "icecreams", name: "Ice Creams", icon: "https://images.pexels.com/photos/22809600/pexels-photo-22809600.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "Munchies", name: "Munchies", icon: "https://images.pexels.com/photos/13060679/pexels-photo-13060679.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Snacks & Drinks" },
  { key: "Skincare", name: "Skincare", icon: "https://images.pexels.com/photos/4239013/pexels-photo-4239013.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Personal Care" },
  { key: "Babycare", name: "Baby Care", icon: "https://images.pexels.com/photos/6849259/pexels-photo-6849259.jpeg?auto=compress&cs=tinysrgb&w=200", group: "Personal Care" },
  { key: "Fragrance", name: "Fragrance", icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDNzYX2UF2IvX6TgLKnERyhTZpK6efgS_WcQ&s", group: "Personal Care" },
  { key: "Bath&Body", name: "Bath & Body", icon: "https://gropharm.in/wp-content/uploads/2021/09/mysore_sandal_soap_75_gm_0.jpg", group: "Personal Care" },
  { key: "Haircare", name: "Hair Care", icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwyA-EQPEkntAxP6RmeMHTWzx74C0KPZtDiA&s", group: "Personal Care" },
  { key: "Cleaningessentials", name: "Cleaning Essentials", icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeqmL97ao_qtN3UdZthPRPALd7S-8KNU8m4A&s", group: "Household Essentials" },
];

const productsByCategory = {
  Fruits: [
    { name: "Apple", price: 150, unit: "1 pc", tag: "Fresh", image: "https://images.pexels.com/photos/1510392/pexels-photo-1510392.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Banana", price: 60, unit: "1 dozen", tag: "Fresh", image: "https://images.pexels.com/photos/6249452/pexels-photo-6249452.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Orange", price: 102, unit: "1 kg", tag: "Organic", image: "https://images.pexels.com/photos/54369/pexels-photo-54369.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Pomegranate", price: 206, unit: "1 kg", tag: "Organic", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9xiF8UcB3cS1uENuiVApre35NOvbF9H0E-w&s" },
    { name: "Dragon Fruit", price: 200, unit: "1 pc", tag: "Fresh", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUyZtKPysXbV1qaXovPQcQz48bFM2lI67aSQ&s" },
    { name: "Black Grapes", price: 70, unit: "500 g", tag: "Organic", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU-iubDfa2q7JXBKejIIskhqpGtted47xS_g&s" },
  ],
  Vegetables: [
    { name: "Tomato", price: 120, unit: "1 kg", tag: "Seeds", image: "https://images.pexels.com/photos/373019/pexels-photo-373019.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Carrot", price: 60, unit: "500 g", tag: "Roots", image: "https://images.pexels.com/photos/32667633/pexels-photo-32667633.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Potato", price: 40, unit: "1 kg", tag: "Roots", image: "https://images.pexels.com/photos/7774212/pexels-photo-7774212.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Lady Finger", price: 90, unit: "500 g", tag: "Seeds", image: "https://images.pexels.com/photos/2583187/pexels-photo-2583187.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Capsicum", price: 30, unit: "500 g", tag: "Seeds", image: "https://images.pexels.com/photos/9573478/pexels-photo-9573478.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Cucumber Green", price: 30, unit: "500 g", tag: "Seeds", image: "https://images.pexels.com/photos/7223305/pexels-photo-7223305.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Beetroot", price: 30, unit: "500 g", tag: "Roots", image: "https://images.pexels.com/photos/7543098/pexels-photo-7543098.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Brinjal", price: 30, unit: "500 g", tag: "Seeds", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXLewiRvw3hdpJPM7-Rkkb_gfF8E8UbVWHEA&s" },
  ],
  "dairy&eggs": [
    { name: "Eggs", price: 30, unit: "6 pcs", tag: "Eggs", image: "https://images.pexels.com/photos/162712/egg-white-food-protein-162712.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { name: "Heritage Fresh Paneer", price: 216, unit: "200 g", tag: "Dairy", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQroyXE1nk6JXRcRNbOPtcPHK64-5OycVg2Iw&s" },
    { name: "Ghomoo Curd", price: 48, unit: "400 g", tag: "Dairy", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTx0AuZKQmBEtWQVoDgpB5vIt5sFKrVIRLAug&s" },
    { name: "Eggs Pack of 6", price: 63, unit: "6 pcs", tag: "Eggs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSGh52bDi0GP9tITllnG-bBb46scpsyrNgAQ&s" },
    { name: "Amul Butter", price: 112, unit: "100 g", tag: "Dairy", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwfyKYGqpRRvSQ6T3BVz3jWyqaU_hZ_kw_Ig&s" },
    { name: "Heritage Milk", price: 49, unit: "500 ml", tag: "Dairy", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1Kr8tzI_XviV8Wy-DOHYMIZljLP8JNRpe_Q&s" },
  ],
  "biscuites&cookies": [
    { name: "Good Day", price: 20, unit: "100 g", tag: "Biscuits", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdM3NjWWOXDo4H4Te6SlWvVuCYdN_j7BZdCQ&s" },
    { name: "Oreo Vanilla", price: 23, unit: "120 g", tag: "Cream", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRco_oF-YraRN6YGZG0CzkHs0TIfwCqNdeWYg&s" },
    { name: "Dark Fantasy Bourbon", price: 36, unit: "150 g", tag: "Cream", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCXOYnRGHLfTs4riRQdKaI0hxufD_reP3iIg&s" },
    { name: "Hide & Seek Black Bourbon", price: 32, unit: "120 g", tag: "Cream", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFz7HqYm95dcF4xpeoSdzi7rUJCn5V523DJg&s" },
    { name: "Marie Light", price: 42, unit: "250 g", tag: "Biscuits", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8pPW5m0UZ9dTJYc8tzcIHB3dhx_ETad6xVg&s" },
  ],
  Chocolates: [
    { name: "DairyMilk", price: 30, unit: "1 pc", tag: "Cadbury", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxAhWU85QxNwW5K_I5ZAVy0H-RwT98xl8v4w&s" },
    { name: "Kitkat", price: 25, unit: "1 pc", tag: "Kitkat", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS299HkX2dy7Zw2Gfyz6XXM2c__z9AJYgBDNg&s" },
    { name: "Munch", price: 20, unit: "1 pc", tag: "Munch", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJN7O4DFb1k-iKFWR9vhskVTkvTISYuBWHtw&s" },
    { name: "Ferrero Rocher", price: 356, unit: "200 g box", tag: "Ferrero", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBTxHQG-UfaximwgdA_NdQc9Rk_jdfhqg7qA&s" },
  ],
  colddrinks: [
    { name: "Nawon Pomegranate", price: 36, unit: "250 ml", tag: "Healthy Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTu6xDIqfFutvhr3QpthCAJ2YrS-gWgo4Xl9w&s" },
    { name: "Thumbs Up", price: 20, unit: "250 ml", tag: "Soft Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkW0a8fpSbLcbUiRRup75220GCqcwzdbM0tA&s" },
    { name: "Sprite", price: 30, unit: "250 ml", tag: "Soft Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUmt5ytE5Oi2od86g_qSUUERH6xX50a3ICOQ&s" },
    { name: "Mogu Mogu Mangue", price: 82, unit: "320 ml", tag: "Healthy Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTLAbNZze__iqS5_RjZVw_fJgOs3mFEDmm4g&s" },
    { name: "Diet Coke", price: 35, unit: "250 ml", tag: "Soft Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR23r76vVmBx3lWufw_XUheIwwySPWBpAIbPg&s" },
    { name: "Red Bull", price: 45, unit: "250 ml", tag: "Soft Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTn57tK-fTDaEDihl7dD6L0Ba1_KpdC0e2wbw&s" },
    { name: "Raw Pressery GrapeFruit", price: 60, unit: "250 ml", tag: "Healthy Drinks", image: "https://neelamfoodlandmumbai.com/cdn/shop/files/13372RAWPRESSERYGRAPEFRUITJUICE250ML_1.jpg?v=1752070844" },
    { name: "Alt Co Oat Drink", price: 54, unit: "180 ml", tag: "Healthy Drinks", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQFKWR9bO5RzPaBHnc-kSkFl3oyPLXYhFfLybWazuaHanNFK3vSszNt3fsgJubXYkw3XYFoxJP2z8KWyDZynXhkvMDqoomBb3eab3yDyfbH4_jJJFI7a9DbdmQZMBwDy4GqkHnMsSQ&usqp=CAc" },
  ],
  frozenFood: [
    { name: "Hungry Veg Momos", price: 133, unit: "400 g", tag: "Momo", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvtnWVhv2WKouIosq7ufS3AAfLBglvRO23Iw&s" },
    { name: "ITC Chicken Nuggets", price: 148, unit: "400 g", tag: "Nuggets", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi85xgdDoeak0dz3AgRo4ADXQ4U35z1D9B4A&s" },
    { name: "French Fries", price: 193, unit: "420 g", tag: "Fries", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-qm4duo5IFx3_P5hZc7L0Fv5w1TQny2IPRQ&s" },
    { name: "Prasuma Momos", price: 146, unit: "400 g", tag: "Momo", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwbZgMnRIrWnS6ysBQmpd76KrlfPNQ12z3Mw&s" },
    { name: "Chicken Fingers", price: 238, unit: "400 g", tag: "Nuggets", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmeHcCRpDPgNDMlcewxAsJNDcJA8xqOExACQ&s" },
  ],
  icecreams: [
    { name: "Havmor Choco Chips Icecream", price: 159, unit: "700 ml", tag: "Havmor", image: "https://www.havmor.com/sites/default/files/styles/502x375/public/gallery/choclate-chips_0.jpg?itok=jeaFOwBl" },
    { name: "Kwality Walls Cornetto Double Chocolate", price: 60, unit: "1 pc", tag: "Kwality", image: "https://tiimg.tistatic.com/fp/1/007/687/kwality-walls-cornetto-double-chocolate-frozen-dessert-with-sweet-delicious-taste-489.jpg" },
    { name: "Majestic Kesar Pista", price: 156, unit: "700 ml", tag: "Kwality", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwuucgf38pmI6BFB_GJ1ZyMFxCQrV_e-8AmA&s" },
    { name: "Amul Moroccan Dry Fruit", price: 134, unit: "500 ml", tag: "Amul", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAJo0W0yAC7yi6uMBpHgWNHJA8NKGvYhhBOg&s" },
    { name: "Nic Icecreams Anjeer", price: 304, unit: "700 ml", tag: "Others", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRURhPOQA7qswdAOTHPeAMvsLVem2m0Sqb2fg&s" },
  ],
  Munchies: [
    { name: "Lays Green", price: 20, unit: "52 g", tag: "Lays", image: "https://www.quickpantry.in/cdn/shop/products/lay-s-chile-limon-potato-chips-32-g-quick-pantry.jpg?v=1710539171" },
    { name: "Bingo Masala Potato Chips", price: 20, unit: "52 g", tag: "Bingo", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnFSOoVItpCtDS1IgvJhEZ1yKvOTlpThQhew&s" },
    { name: "Diamond Plain Salted", price: 20, unit: "55 g", tag: "Others", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfGidNyQ_BnI_fUaysLaiBAcDU5GVYXoGhiQ&s" },
    { name: "Bingo Mad Angles", price: 20, unit: "72 g", tag: "Bingo", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgzR3smweL1_cN0Ytk0EYhVB6SDsLyrR97gQ&s" },
    { name: "Lays Red", price: 20, unit: "52 g", tag: "Lays", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvQQj4VBsq_VVBWksjul6rzzlwAagtMJeC8Q&s" },
    { name: "Haldirams Tasty Nuts", price: 20, unit: "200 g", tag: "Others", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqLBKjWKLz75ayOya8jbOEJukMWNDn1W5u5A&s" },
    { name: "Lays Orange", price: 20, unit: "52 g", tag: "Lays", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsvvglakdztRtrgxeNxM_zI14_-PFJQAyxrQ&s" },
  ],
  Skincare: [
    { name: "Cerave Moisturizing Cream", price: 106, unit: "236 ml", tag: "Moisturizer", image: "https://static.beautytocare.com/cdn-cgi/image/width=1600,height=1600,f=auto/media/catalog/product//c/e/cerave-moisturizing-lotion-dry-to-very-dry-skin-236ml_1_2_1.jpg" },
    { name: "Dot & Key Vitamin C Serum", price: 125, unit: "30 ml", tag: "Serum", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2zHW3UqIkmrx6u_Z6akSUibYSDW-TYhYkNA&s" },
    { name: "Deconstruct Sunscreen", price: 153, unit: "50 g", tag: "Sunscreen", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoD4Qs_VxGV-siyadSQ7QdHMTc0N4mAnQZNg&s" },
    { name: "The Derma Face Wash", price: 214, unit: "100 ml", tag: "Face Wash", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9mnwVxhwUA4D1ZVnCS-1YgfsO55SRkS2Xpg&s" },
    { name: "Nivea Moisturizing Cream", price: 326, unit: "400 ml", tag: "Moisturizer", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVH6g4uY4AUcYrJtcZ7kLI1t3AOEx-wxgtaA&s" },
    { name: "Avene Sunscreen", price: 342, unit: "50 ml", tag: "Sunscreen", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWsdsPrxOMeD6gskaghNkcjHYahOTN6V-ZXw&s" },
    { name: "Minimalist Serum", price: 249, unit: "30 ml", tag: "Serum", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUhoWRoM0AQQu6EKlbK9YHkZRIe1YWNwQAQQ&s" },
  ],
  Babycare: [
    { name: "Cetaphil Baby Lotion", price: 20, unit: "100 ml", tag: "Baby Lotion", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1Vzxb7p3SQvLkMrQPmAihkJN-lOanBaVBjg&s" },
    { name: "Pigeon Wipes", price: 20, unit: "72 pcs", tag: "Wipes", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNPbdeRnPRTzumIKUrcu1H4HxyKCbM-IJyCA&s" },
    { name: "Himalaya Baby Diapers", price: 20, unit: "1 pc", tag: "Diapers", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToNId3k9r9S796XfoiFK6mxFr9-lmKyDil2g&s" },
    { name: "Aveeno Baby Lotion", price: 20, unit: "100 ml", tag: "Baby Lotion", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsF7rP_MNVa560M8MDJwmnkMLiSwJFuUbsRQ&s" },
    { name: "Pampers Pants", price: 20, unit: "1 pc", tag: "Diapers", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe-Q_0BT-jfFELY9xIqhd3uSjMevpVEDMFpA&s" },
    { name: "Apollo Wipes", price: 20, unit: "72 pcs", tag: "Wipes", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpWzMRSN_tk4j8EXySAaPi5aaf4_wls4CDdA&s" },
  ],
  Fragrance: [
    { name: "Wild Stone Set of 3", price: 366, unit: "3 pcs", tag: "Wild Stone", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDNzYX2UF2IvX6TgLKnERyhTZpK6efgS_WcQ&s" },
    { name: "The Man Company", price: 142, unit: "100 ml", tag: "The Man Company", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTY3SSMEc70uoAQzq4FMbyu4XS1jlsksTxrqg&s" },
    { name: "Wild Stone Body Spray", price: 125, unit: "150 ml", tag: "Wild Stone", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZXfe8K0_maZdU9Il4fpQanMX-fuHpmH3ojw&s" },
    { name: "Park Avenue Grace", price: 144, unit: "100 ml", tag: "Park Avenue", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNLbs4v00Wx3GkAjPCrtiHdgA_BK2718l5eg&s" },
    { name: "The Man Company Water", price: 126, unit: "100 ml", tag: "The Man Company", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2ncFKC8rALgp36H7_egbQtAgXK_uK4tiYhQ&s" },
    { name: "Park Avenue Voyage", price: 131, unit: "150 ml", tag: "Park Avenue", image: "https://cdn.zeptonow.com/production/ik-seo/tr:w-312,ar-2400-2400,pr-true,f-auto,,q-40/cms/product_variant/52b3b6e3-9ed2-4426-ad38-0a68e00fd596/ParkAvenue-Voyage-Deodorant-Spray-for-men.jpeg" },
    { name: "Skinn Body Perfume", price: 426, unit: "100 ml", tag: "Others", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdgL7CEiaX8f2QCVzen_iO-fh8YzRzIDfmPg&s" },
  ],
  "Bath&Body": [
    { name: "Mysore Sandal Soap", price: 42, unit: "75 g", tag: "Soap", image: "https://gropharm.in/wp-content/uploads/2021/09/mysore_sandal_soap_75_gm_0.jpg" },
    { name: "Santoor", price: 28, unit: "100 g", tag: "Soap", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsfaPFisGdN-N0wTuUMQtlh4CHskbTzioo8g&s" },
    { name: "Colgate Strong Teeth", price: 40, unit: "100 g", tag: "Tooth Paste", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlJdv5LlI_uGVUm6tg5yopFeKtmJRCrXFuGQ&s" },
    { name: "Close Up Mega Saver Pack", price: 148, unit: "200 g", tag: "Tooth Paste", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3rhRfYbjDZMEh4DF1VFcdKuqJVcW5kmg2ew&s" },
    { name: "Bombay Shaving Company Sensi Smart3", price: 165, unit: "1 pc", tag: "Shaving Essentials", image: "https://www.jiomart.com/images/product/original/494272094/bombay-shaving-company-sensi-smart-3-precision-blade-razor-product-images-o494272094-p608663042-0-202404031042.jpg?im=Resize=(1000,1000)" },
    { name: "Wild Stone Mens Grooming Kit", price: 522, unit: "1 kit", tag: "Shaving Essentials", image: "https://www.wildstone.in/cdn/shop/products/02.jpg?v=1707730319" },
  ],
  Haircare: [
    { name: "Almond Hair Oil", price: 109, unit: "200 ml", tag: "Oil", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwyA-EQPEkntAxP6RmeMHTWzx74C0KPZtDiA&s" },
    { name: "TRESemme Hair Conditioner", price: 203, unit: "340 ml", tag: "Conditioner", image: "https://www.tresemme.in/cdn/shop/files/11615_S1_8901030700743_5f00293a-7070-47c9-96a7-f1bf9a936219.jpg?v=1686039738&width=500" },
    { name: "Naturali Hair Conditioner", price: 129, unit: "250 ml", tag: "Conditioner", image: "https://naturali.co.in/cdn/shop/files/Naturali_Anti-Hairfall_Conditioner-PDP_Update-01.webp?v=1758783654&width=1100" },
    { name: "Bevel Hair Conditioner", price: 60, unit: "200 ml", tag: "Conditioner", image: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1706033449-screen-shot-2024-01-23-at-1-10-26-pm-65b0011d6f7f1.png?crop=0.639xw:1.00xh;0.149xw,0&resize=980:*" },
    { name: "Minimalist Hair Serum", price: 576, unit: "30 ml", tag: "Serum", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQX6SaJwIm3quSTxdO6pY_ttljRbEaMhMpXCUc6Aw_iyphkQyq6up0WzDfYSetAM9vtyZMFvjCyyq2uQPAfaYioJlvj-04cBJd5JzfqLacMnP2DrlhCuIsVVsM0HcOk_bAlvW8p3Cs&usqp=CAc" },
    { name: "Streax Hair Serum", price: 499, unit: "45 ml", tag: "Serum", image: "https://niram.in/cdn/shop/products/01-streax_professional_vitariche_gloss_hair_serum.jpg?v=1587192180" },
  ],
  Cleaningessentials: [
    { name: "Surf Excel Matic Front Load Liquid", price: 130, unit: "1 L", tag: "Liquid", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQ81mxTYuydPKjzAzbzOoRO_XrEmDa1jcj7VCRSvej_yT8XGjPrpCDgXS4IHcMezg7l5V8dOIjlQjmYFTEfoXAgvA2bhtcZtYCzVJNWevxCMArtOL5vrZMW9iDrfD4-r5Lpvifq-e8&usqp=CAc" },
    { name: "Rin Soap", price: 20, unit: "1 pc", tag: "Soap", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeqmL97ao_qtN3UdZthPRPALd7S-8KNU8m4A&s" },
    { name: "Surf Excel Quick Wash", price: 216, unit: "1 kg", tag: "", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRndIWMcgwL0oUP-eLOpJ584j10UEngWlUe5g&s" },
    { name: "Ariel Power Gel", price: 312, unit: "1 L", tag: "Liquid", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg_kFmo8RpsliDBKs5IrZuGTXeo7NuKtnBCA&s" },
    { name: "Rin Powder", price: 45, unit: "1 kg", tag: "Powder", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAB1r3A0-1zzekcSG1f6QXttGgxc_GQYkdLA&s" },
  ],
};

async function seed() {
  await connectDB();

  await Promise.all([Category.deleteMany({}), Product.deleteMany({})]);

  const createdCategories = await Category.insertMany(
    categories.map((c) => ({
      name: c.name,
      slug: slugify(c.name),
      icon: c.icon,
      group: c.group,
    }))
  );

  const categoryByKey = new Map(categories.map((c, i) => [c.key, createdCategories[i]]));

  const products = [];
  for (const [key, items] of Object.entries(productsByCategory)) {
    const category = categoryByKey.get(key);
    for (const item of items) {
      products.push({
        name: item.name,
        price: item.price,
        unit: item.unit,
        image: item.image,
        category: category._id,
        tags: item.tag ? [item.tag] : [],
        description: `${item.name} - fresh and delivered fast.`,
      });
    }
  }
  await Product.insertMany(products);

  const adminEmail = "admin@quickkart.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "QuickKart Admin",
      email: adminEmail,
      password: "Admin@123",
      role: "admin",
    });
    console.log(`Admin account created: ${adminEmail} / Admin@123`);
  }

  console.log(`Seeded ${createdCategories.length} categories and ${products.length} products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
