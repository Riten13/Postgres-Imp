import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import multer from "multer";
import session from "express-session";
import passport from "passport";
import axios from "axios";
import { Strategy as LocalStrategy } from "passport-local";
import cookieParser from "cookie-parser";

try {
    process.loadEnvFile?.();
} catch {
    // Ignore when .env is absent and variables are provided by the environment.
}

const app = express();
const port = Number(process.env.PORT) || 3000;
const API_URL = process.env.PAYMENT_API_URL || "https://fake-payment-gateway-nmjg.onrender.com/api/v1/payment/phone";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";
let CurrentUser = "";
let alertmess = 2;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");
app.use(express.json());
app.use(cookieParser());

app.use(session({
    secret: process.env.SESSION_SECRET || "change-me-in-env",
    resave: false,
    saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());

const db = new pg.Client({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: process.env.PG_DATABASE,
    password: process.env.PG_PASSWORD,
    port: Number(process.env.PG_PORT) || 5432,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : false
});
db.connect();

function getCurrentUser(user) {
    CurrentUser = user;
}
function User() {
    return CurrentUser;
}

async function fetchProducts() {
    const result = await db.query(
        `SELECT p.id, p.name, p.description, p.price,p.category, 
              COALESCE(json_agg(ENCODE(pi.image, 'base64')) FILTER (WHERE pi.image IS NOT NULL), '[]') AS images 
       FROM products p 
       LEFT JOIN product_images pi ON p.id = pi.product_id 
       GROUP BY p.id 
       ORDER BY p.id ASC`
    );
    return result.rows; // No need to parse 'images' field
}

async function fetchSales() {
    const result = await db.query(
        `SELECT name, email, products, address, payment, total FROM sales ORDER BY id DESC`
    );
    return result.rows; // No need to parse 'images' field
}

async function fetchProductsformy() {
    const result = await db.query(
        `SELECT p.id, p.name, p.description, p.price, p.category, (
            SELECT ENCODE(pi.image, 'base64') 
            FROM product_images pi 
            WHERE pi.product_id = p.id 
            LIMIT 1
        ) AS first_image FROM products p ORDER BY p.id ASC;`
    );
    return result.rows;
}

async function fetchProductsByCategory(category) {
    const result = await db.query(
        `SELECT p.id, p.name, p.description, p.price, p.category, (
            SELECT ENCODE(pi.image, 'base64') 
            FROM product_images pi 
            WHERE pi.product_id = p.id 
            LIMIT 1
        ) AS first_image 
        FROM products p 
        WHERE p.category = $1
        ORDER BY p.id ASC;`,
        [category]
    );
    return result.rows;
}


async function getProductById(productId) {
    const result = await db.query(
        `SELECT p.id, p.name, p.description, p.price, p.category, 
                COALESCE(json_agg(ENCODE(pi.image, 'base64')) FILTER (WHERE pi.image IS NOT NULL), '[]') AS images 
         FROM products p 
         LEFT JOIN product_images pi ON p.id = pi.product_id 
         WHERE p.id = $1
         GROUP BY p.id 
         ORDER BY p.id ASC`,
        [productId]
    );
    return result.rows[0]; // Return a single product object
}
async function getProductByName(productId) {
    const result = await db.query(
        `SELECT p.name 
         FROM products p 
         WHERE p.id = $1`,
        [productId]
    );
    return result.rows[0]; // Return a single product object
}

async function InsertSales(name,email,Products,address,paymentMethod,totalAmount) {
    const salesResult = await db.query(
        "INSERT INTO sales (name, email, products, address, payment,total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        [name,email,Products,address,paymentMethod,totalAmount]
    );
    return salesResult;
}

async function getCartProducts(productIds) {
    if (productIds.length === 0) return [];
    const result = await db.query(
        `SELECT id, name, description, price, 
         (SELECT ENCODE(image, 'base64') FROM product_images WHERE product_id = p.id LIMIT 1) AS image 
         FROM products p WHERE id = ANY($1)`,
        [productIds]
    );
    return result.rows;
}

function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect("/login");
}

function ensureAdmin(req, res, next) {
    if (req.isAuthenticated() && ADMIN_EMAIL && req.user.email === ADMIN_EMAIL) {
        return next();
    }
    res.status(403).send("Access denied");
}

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({ storage: storage }).array("images", 5); // ✅ Fixed


app.get("/", async (req, res) => {
    res.render("home.ejs");
});

app.get("/user", ensureAuthenticated, async (req, res) => {
    const products = await fetchProductsformy();
    for (let i = 0; i < products.length; i++) {
        products[i].discount = ((products[i].price * 100) / 30).toFixed(2)
    }
    let mess = alertmess;
    alertmess += 1;
    res.render("index.ejs", { products,mess });
})

app.get("/logout", (req, res) => {
    req.logout((err) => {
        if (err) return next(err);
        CurrentUser = "";
        res.redirect("/");
    });
});

app.get("/login", (req, res) => {
    res.render("login.ejs");
});

// app.get("/admin", ensureAdmin, (req, res) => {
//     res.render("admin.ejs")
// })

app.get("/register", (req, res) => {
    res.render("register.ejs");
});
app.get("/additem", ensureAdmin, (req, res) => {
    res.render("additem.ejs")
})

app.get("/cart-items", async (req, res) => {
    const cart = req.cookies.cart ? req.cookies.cart.split(",").filter(id => id.trim() !== "") : [];

    if (cart.length === 0) {
        return res.json([]); // Return an empty cart to prevent query errors
    }
    try {
        const cartProducts = await getCartProducts(cart.map(id => parseInt(id, 10)).filter(Number.isInteger));
        res.json(cartProducts);
    } catch (error) {
        console.error("Error fetching cart items:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post("/procced", async (req, res) => {
    const cart = req.cookies.cart ? req.cookies.cart.split(",").filter(id => id.trim() !== "") : [];
    // const { ad2, description, price } = req.body;
    const {fname,lname,email,address1,address2,state1,zip,paymentMethod}= req.body;
    const totalAmount =  parseInt(req.body.totalAmount);
    const name = fname+" "+lname;
    const address = address1 +", "+ address2 +", "+ state1 +", "+ zip;
    
    // console.log(fname)
    try {
        let Products = "";
        for (const id of cart) {
            const product = await getProductByName(parseInt(id, 10));
            if (product) {
                Products += product.name + ", ";
            }
        }
        console.log(name,email,Products,address,paymentMethod,totalAmount);
        const mydata = await InsertSales(name,email,Products,address,paymentMethod,totalAmount);
        console.log(mydata.rows[0].id);
        const mybody = {
            app_name: "Ghar ka Jhoola",
            service: Products,
            customer_email:email,
            invoice:mydata.rows[0].id,
            phone_number: "9372505753",
            phone_holder_name : name,
            amount: totalAmount,
            currency: "INR"
        }
        alertmess = 3123;
        const result = await axios.post(API_URL, mybody);
        res.clearCookie('cart');
        res.redirect("/user");

    } catch (error) {
        console.error("Error fetching cart items:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});


app.get("/category", (req, res) => {
    res.render("category.ejs")
})

app.get("/checkout", async (req, res) => {
    const myemail = User();
    res.render("checkout.ejs", { myemail });
});



app.post("/product-specific", async (req, res) => {
    const id = req.body.productId;
    const product = await getProductById(id);
    product.discount = ((product.price * 100) / 30).toFixed(2)
    res.render("specfic.ejs", { product })

})
app.get("/search", async (req, res) => {
    try {
        const searchQuery = req.query.query;
        if (!searchQuery) {
            return res.redirect("/");
        }

        const result = await db.query(
            "SELECT id FROM products WHERE name ILIKE $1 ORDER BY name LIMIT 10",
            [`%${searchQuery}%`]
        );

        if (result.rows.length === 0) {
            res.render("specfic.ejs", { product: null });
        }

        const product = await getProductById(result.rows[0].id);
        res.render("specfic.ejs", { product });
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});


app.post("/register", async (req, res) => {
    const email = req.body.username;
    const pass = req.body.password;
    try {
        const check = await db.query("SELECT * from users where email=$1", [email]);


        if (check.rows.length > 0) {
            res.send("Email Already Exists, Try Another email");
        } else {
            await db.query("INSERT INTO users(email,password) values($1,$2)", [email, pass]);
            console.log("INSERTED SUCCESSFULLY");
            res.redirect("/user")
        }
    } catch (err) {
        console.log("NOT INSERTED");
        console.log(err);
    }
});

app.post("/login", passport.authenticate("local", { failureRedirect: "/login" }), (req, res) => {
    if (ADMIN_EMAIL && req.user.email === ADMIN_EMAIL) {
        req.user.isAdmin = true;
        res.redirect("/additem");
    } else {
        // CurrentUser = req.user.email;
        getCurrentUser(req.user.email);
        req.user.isAdmin = false;
        res.redirect("/user");
    }
});

app.get("/upper", async (req, res) => {
    const products = await fetchProductsByCategory("upper")
    for (let i = 0; i < products.length; i++) {
        products[i].discount = ((products[i].price * 100) / 30).toFixed(2)
    }
    res.render("upper.ejs", { products });
})

app.get("/lower", async (req, res) => {
    const products = await fetchProductsByCategory("lower")
    for (let i = 0; i < products.length; i++) {
        products[i].discount = ((products[i].price * 100) / 30).toFixed(2)
    }
    res.render("lower.ejs", { products });
})

app.get("/shoes", async (req, res) => {
    const products = await fetchProductsByCategory("shoes")
    for (let i = 0; i < products.length; i++) {
        products[i].discount = ((products[i].price * 100) / 30).toFixed(2)
    }
    res.render("shoes.ejs", { products });
})

app.get("/accessories", async (req, res) => {
    const products = await fetchProductsByCategory("accessory")
    for (let i = 0; i < products.length; i++) {
        products[i].discount = ((products[i].price * 100) / 30).toFixed(2)
    }
    res.render("access.ejs", { products });
})

// users to show on admin page
app.get("/adminusers", ensureAdmin, async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM users ORDER BY id ASC");
        res.render("users.ejs", { users: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching users.");
    }
});
// Route to upload items for admin
app.post("/upload", upload, async (req, res) => {
    const { name, description, price } = req.body;
    const category = req.body.category;
    const quantity = req.body.quantity;
    const files = req.files;

    try {
        // Insert product details
        const productResult = await db.query(
            "INSERT INTO products (name, description, price, category, quantity) VALUES ($1, $2, $3, $4, $5) RETURNING id",
            [name, description, price, category, quantity]
        );
        const productId = productResult.rows[0].id;

        // Insert each image
        for (let file of files) {
            await db.query(
                "INSERT INTO product_images (product_id, image) VALUES ($1, $2)",
                [productId, file.buffer]
            );
        }

        res.redirect("/additem");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error uploading product.");
    }
});
// image show and product in admin page
app.get("/products", ensureAdmin, async (req, res) => {
    const products = await fetchProducts();
    res.render("products.ejs", { products });
});

app.get("/order",async(req,res)=>{
    const products = await fetchSales();
    res.render("order.ejs",{products})
})
app.post("/edit", async (req, res) => {
    const { updatedProductId, updatedProductName, updatedProductDescription, updatedProductPrice } = req.body;
    try {
        await db.query("UPDATE products SET name = $1, description = $2, price = $3 WHERE id = $4", [
            updatedProductName, updatedProductDescription, updatedProductPrice, updatedProductId
        ]);
    } catch (err) {
        console.error(err);
    }
    res.redirect("/products");
});
app.post("/delete", async (req, res) => {
    const { deleteProductId } = req.body;
    try {
        await db.query("DELETE FROM product_images WHERE product_id = $1", [deleteProductId]);
        await db.query("DELETE FROM products WHERE id = $1", [deleteProductId]);
        console.log("Product delected")
    } catch (err) {
        console.error(err);
    }
    res.redirect("/products");
});

//Authenticatoin of user
passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const result = await db.query("SELECT * FROM users WHERE email = $1", [username]);

        if (result.rows.length > 0) {
            const user = result.rows[0];

            if (password === user.password) { // Use bcrypt in production
                return done(null, user);
            } else {
                return done(null, false, { message: "Incorrect password" });
            }
        } else {
            return done(null, false, { message: "User not found" });
        }
    } catch (err) {
        return done(err);
    }
}));
passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((user, done) => {
    done(null, user);
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
