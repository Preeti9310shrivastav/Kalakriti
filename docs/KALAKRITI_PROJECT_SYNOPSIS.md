# PROJECT SYNOPSIS

**on**

## KALAKRITI – HANDMADE CULTURAL HERITAGE MARKETPLACE

**by**

**[AMAN SHRIVASTAV]**  
**[UNIVERSITY ROLL NUMBER]**

Submitted to the Department of Computer Applications in partial fulfillment of the requirements for the degree of  
**Master of Computer Application**

Under the guidance of  
**[Guide Name] — Assistant Professor**  
Department of Computer Applications

**[Insert ABES Engineering College Logo Here — Estd. 2000]**

**ABES Engineering College, Ghaziabad**  
**AFFILIATED TO**  
**Dr. A.P.J. ABDUL KALAM TECHNICAL UNIVERSITY, U.P., LUCKNOW**  
**Session 2026–2027**

---

| S. NO. | TABLE OF CONTENT | PAGE NO. |
| :--- | :--- | :---: |
| **Chapter 1:** | **Introduction** | **1** |
| | 1.1 PROBLEM DEFINITION / STATEMENT | 1 |
| | 1.2 OBJECTIVE / PROJECT OBJECTIVE | 1 |
| | 1.3 SCOPE OF PROJECT | 1 |
| **Chapter 2:** | **SYSTEM REQUIREMENTS** | **2** |
| | 2.1 FUNCTIONAL REQUIREMENT | 2 |
| | 2.2 NON-FUNCTIONAL REQUIREMENT | 2 |
| | 2.3 HARDWARE REQUIREMENT | 2 |
| | 2.4 SOFTWARE REQUIREMENT | 2 |
| | 2.5 USE CASES | 3 |
| **Chapter 3:** | **SYSTEM DESIGN** | **4** |
| | 3.1 SYSTEM ARCHITECTURE | 4 |
| | 3.2 DATA FLOW DIAGRAM (DFD) | 4 |
| | 3.3 ENTITY-RELATIONSHIP DIAGRAM | 5 |
| **Chapter 4:** | **TECHNOLOGY STACK** | **6** |
| | 4.1 TECHNOLOGY STACK | 6 |

---

## CHAPTER 1: INTRODUCTION

**Kalakriti – Handmade Cultural Heritage Marketplace** is a full-stack web-based e-commerce and artisan empowerment application developed using the **MERN Stack** (**MongoDB, Express.js, React.js, and Node.js**) with JWT authentication, `bcryptjs` password hashing, and Multer image uploads. The platform connects traditional Indian artisans—such as Madhubani folk painters, Banarasi handloom weavers, Jaipur blue pottery artisans, Bastar Dhokra metalworkers, Kutch terracotta potters, and Channapatna lacquerware toy makers—directly with buyers and cultural art collectors. Unregistered visitors can explore regional craft clusters and cultural stories, register or sign in as either a **Buyer & Collector** or an **Artisan Seller**, save crafts to a personal wishlist, complete purchases with atomic stock checkout, and manage listings and patron orders through an integrated **Artisan Studio**.

### 1.1 PROBLEM DEFINITION / STATEMENT

Rural and heritage artisans across India often rely on intermediaries, seasonal exhibitions, or disconnected social media pages to sell their handmade work. Consequently, artisans lose a significant portion of their income to middlemen, while buyers lack a dedicated, trustworthy platform to verify regional authenticity, understand the cultural heritage behind each piece, or order directly from makers. Traditional generic marketplaces prioritize mass-produced inventory and fail to provide regional heritage discovery, natural-material storytelling, and seamless collector-to-artisan onboarding.

### 1.2 OBJECTIVE / PROJECT OBJECTIVE

- **Cultural Marketplace Portal**: Build an attractive, responsive web marketplace showcasing India's regional handmade traditions (*Folk Paintings, Handloom & Textiles, Pottery & Clay, Brass & Metalwork, Woodcraft & Toys*).
- **Secure Role-Based Authentication**: Implement user registration and login (`/api/auth/register`, `/api/auth/login`) with `bcryptjs` password hashing, unique email indexing in MongoDB, and JWT session tokens.
- **Seamless Collector-to-Artisan Onboarding**: Support both `buyer` and `artisan` roles during signup, and allow buyers to activate Artisan Studio in one click via profile update (`/api/auth/profile`).
- **Rich Discovery & Wishlist Management**: Provide category filters, regional heritage cluster cards, keyword search, price sorting, cultural story modals, and per-user wishlist bookmarking.
- **Artisan Studio & Media Uploads**: Enable artisans to publish, edit, and delete handmade listings (`/api/products`) with local image upload support (`/api/upload` via Multer) or curated heritage SVG presets.
- **Atomic Checkout & Order Tracking**: Validate and decrement craft stock atomically in MongoDB during checkout (`/api/orders`) with automatic rollback on partial failures and order status management (`Confirmed` -> `Crafted & Packed` -> `Shipped` -> `Delivered`).

### 1.3 SCOPE OF PROJECT

Kalakriti covers end-to-end user onboarding, JWT authentication, regional craft discovery, cultural storytelling, wishlist persistence, shopping basket checkout, and an Artisan Studio for listing management and order fulfillment. It supports two primary user roles: **Buyer / Collector** (browses crafts, saves wishlists, places orders, tracks delivery status) and **Artisan Seller** (creates/edits/removes crafts, uploads photos, views craft earnings, and updates patron order statuses). Live third-party banking/UPI payment gateway settlement and external courier GPS tracking are outside the current academic scope.

---

## CHAPTER 2: SYSTEM REQUIREMENTS

### 2.1 FUNCTIONAL REQUIREMENT

- **User Registration & Authentication**: Users must be able to register with Full Name, unique Email ID, Password (minimum 6 characters), and Role (`buyer` or `artisan`), and sign in securely using JWT tokens.
- **Explore, Search & Filter Crafts**: Visitors and authenticated users must be able to filter crafts by category, heritage region, artisan, search keyword, and price order.
- **Cultural Heritage Story & Wishlist**: Opening a craft must display its cultural story, artisan metadata, and natural materials, with authenticated wishlist toggling.
- **Basket & Atomic Checkout**: Users must be able to manage cart quantities within available stock, enter shipping address and payment method, and place orders confirmed in MongoDB.
- **Artisan Studio Operations**: Authenticated artisans must be able to publish, edit, and remove craft listings, upload product images, inspect patron orders, and update fulfillment statuses.

### 2.2 NON-FUNCTIONAL REQUIREMENT

- **Security & Data Integrity**: Passwords are salted and hashed with `bcryptjs`; protected endpoints verify JWT tokens and seller ownership; unique email indexing prevents duplicate user accounts.
- **Transactional Consistency**: Order placement performs atomic conditional stock updates (`stock >= quantity`) in MongoDB with rollback if any cart line item fails.
- **Availability & Resilience**: Supports MongoDB Atlas via `MONGODB_URI` as well as automatic local WiredTiger MongoDB fallback when no external `mongod` service is active on port `27017`.
- **Responsiveness & Usability**: React Router single-page navigation and warm editorial styling ensure smooth desktop and mobile interaction without full-page reloads.

### 2.3 HARDWARE REQUIREMENT

- **Processor**: Intel Core i3 / AMD Ryzen 3 or higher (64-bit).
- **RAM**: Minimum 4 GB (8 GB recommended for running frontend, backend, and MongoDB concurrently).
- **Storage**: At least 2 GB of free disk space for source code, `node_modules`, uploaded craft photos, and MongoDB data.
- **Network**: Broadband internet connection for MongoDB Atlas connectivity and Google Fonts.

### 2.4 SOFTWARE REQUIREMENT

- **Operating System**: Windows 10/11, macOS, or Linux.
- **Runtime & Frameworks**: Node.js, npm, Express.js 5, React.js 19 (Vite 6), React Router v7, and Mongoose ODM.
- **Database & Tools**: MongoDB (Local Server / MongoDB Atlas / `mongodb-memory-server`), MongoDB Compass, Visual Studio Code, and Google Chrome / Microsoft Edge.

### 2.5 USE CASES

The system involves two primary actors—the **Buyer / Collector** and the **Artisan Seller**—interacting across five core use cases: *(a) Register & Authenticate Account*, *(b) Browse, Filter & Search Heritage Crafts*, *(c) Save Wishlist & Checkout Order*, *(d) Activate Artisan Studio & Upload Craft*, and *(e) Manage Craft Listings & Order Status*.

![Figure 1: Use Case Diagram of Kalakriti Handmade Cultural Heritage Marketplace](./diagrams/fig1_use_case.png)

*Figure 1: Use Case Diagram of Kalakriti Handmade Cultural Heritage Marketplace*

---

## CHAPTER 3: SYSTEM DESIGN

### 3.1 SYSTEM ARCHITECTURE

Kalakriti implements a decoupled three-tier client-server REST architecture. The React.js Single Page Application (Vite on Port `5173`) manages client state via `StoreContext` and forwards `/api` and `/uploads` requests to the Express.js REST API (Port `5050`), which enforces JWT middleware, stores uploaded images via Multer, and persists documents in MongoDB via Mongoose ODM.

![Figure 2: Three-Tier System Architecture of Kalakriti](./diagrams/fig2_architecture.png)

*Figure 2: Three-Tier System Architecture of Kalakriti*

### 3.2 DATA FLOW DIAGRAM (DFD)

The Level 0 Context Diagram depicts the Kalakriti Marketplace Engine interacting with **Buyer / Collector** and **Artisan Seller** external entities—exchanging registration/login requests, catalog queries, craft uploads, order checkouts, and order fulfillment updates.

![Figure 3: DFD Level 0 – Context Diagram of Kalakriti](./diagrams/fig3_dfd_level0.png)

*Figure 3: DFD Level 0 – Context Diagram of Kalakriti*

### 3.3 ENTITY-RELATIONSHIP DIAGRAM

The MongoDB schema models data across three Mongoose collections: **USER** (`users`, containing user credentials, role, region, specialty, and an embedded `wishlist[]` array), **PRODUCT** (`products`, linked `1:N` to its artisan seller), and **ORDER** (`orders`, linked `1:N` to its buyer with embedded `items[]` subdocuments).

![Figure 4: Entity-Relationship Diagram of Kalakriti MongoDB Collections](./diagrams/fig4_er_diagram.png)

*Figure 4: Entity-Relationship Diagram of Kalakriti MongoDB Collections*

---

## CHAPTER 4: TECHNOLOGY STACK

### 4.1 TECHNOLOGY STACK

**Table 1: Technology Stack and Layer Responsibilities**

| Technology | Purpose |
| :--- | :--- |
| **React.js 19 (Vite 6) & React Router** | Builds the interactive Single Page Application, Explore Gallery, Auth screens, Cart Drawer, Orders, and Artisan Studio. |
| **HTML5, CSS3 & Lucide React** | Provides semantic markup, heritage editorial styling (`styles.css`), bespoke SVG craft illustrations, and UI icons. |
| **Node.js & Express.js 5** | Runs the backend REST server on Port `5050` and exposes `/api/auth`, `/api/products`, `/api/orders`, and `/api/upload` APIs. |
| **MongoDB & Mongoose ODM** | Persists `users`, `products`, and `orders` collections with schema validation, unique email indexing, and atomic stock updates. |
| **JWT, bcryptjs, Multer & Dotenv** | Manages stateless token authentication, salted password hashing, artisan craft photo uploads, and environment configuration. |
