Atelier Dress Studio
PROJECT: ATELIER — AI-Powered Customized Dress Design and Ordering Platform
1. YOUR ROLE
Act as an expert full-stack application developer, AI product designer, UI/UX designer, and fashion technology specialist.

Build a complete, modern, responsive, AI-powered fashion customization and e-commerce application called ATELIER, with the tagline:

"Customize Your Style. Wear Your Imagination."

Do not build only a landing page or a static UI prototype. Build a functional application with working navigation, forms, customization tools, design previews, price estimation, order placement, and order tracking.

The application should be suitable for demonstrating a real-world software project and presenting it as an AI-powered fashion innovation.

2. PROJECT VISION
ATELIER solves a common problem in the clothing industry: customers often cannot find ready-made dresses that match their exact preferences, and customized clothing customers may not know how their dress will look, how much it will cost, or when it will arrive before placing an order.

Create a platform where customers can describe the dress they imagine, customize every important detail, preview a proposed design, understand the estimated price, see the expected delivery date, and place an order.

The application must connect three things:

The customer's imagination: What they want to wear.

AI-assisted design: Transforming their requirements into a proposed dress design.

Real-world production: Organizing the specifications so a tailor or designer can produce the dress.

Prioritize creative freedom, affordability, transparency, convenience, and clear communication between customers and clothing professionals.

3. TARGET USERS
Design the application for the following user groups:

A. Customers
Customers can explore dress styles, customize outfits, generate design previews, view estimated prices and delivery dates, make payments, and track orders.

B. Tailors and Designers
Tailors and designers can view assigned orders, access customer measurements and design specifications, update production progress, and communicate relevant order information.

C. Vendors and Clothing Businesses
Vendors can manage fabrics, product options, pricing, incoming orders, inventory information, and order assignments.

D. Delivery Partners
Delivery partners can view assigned deliveries, access necessary delivery information, and update delivery statuses.

E. Administrator
The administrator can manage users, vendors, tailors, products, orders, pricing rules, and overall application activity.

Implement appropriate role-based access so each user can access only the functions relevant to their role.

4. VISUAL DESIGN AND BRAND IDENTITY
Create a premium fashion-tech experience.

The interface should feel like a combination of a luxury fashion boutique, an intelligent design studio, and a modern e-commerce application.

Design direction
Brand name: ATELIER.

Tagline: Customize Your Style. Wear Your Imagination.

Primary background: warm ivory or soft cream.

Primary accent: elegant burgundy.

Secondary accents: muted rose, champagne beige, and charcoal.

Typography: sophisticated editorial typography for headings and highly readable fonts for body text.

Layout: generous whitespace, elegant cards, clean navigation, and high-quality fashion imagery.

Buttons: polished, consistent, and clearly distinguishable.

Animations: subtle transitions and smooth interactions.

Responsive design: optimized for mobile phones, tablets, and desktop computers.

Use realistic fashion imagery, fabric textures, dress illustrations, and elegant visual elements wherever appropriate.

Avoid an overly generic e-commerce template. ATELIER should have its own recognizable visual identity.

5. HOMEPAGE
Build an attractive homepage with the following sections.

Navigation bar
Include:

ATELIER logo.

Home.

Explore Styles.

Customize a Dress.

How It Works.

My Orders.

Login/Register.

Profile icon.

Provide a prominent "Design Your Dress" button.

Hero section
Use a beautiful fashion-focused visual with a headline:

"Your Imagination. Your Design. Your ATELIER."

Supporting text:

"Create a dress that reflects your personality. Describe your vision, customize every detail, preview your design, and bring it to life with ATELIER."

Primary button: "Start Designing"

Secondary button: "Explore Collections"

Explore dress categories
Display attractive cards for:

Traditional Wear.

Western Wear.

Indo-Western Wear.

Party Wear.

Casual Wear.

Custom Designs.

These should be selectable categories, not merely decorative cards.

How ATELIER works
Display the following steps:

Describe your dream dress.

Customize the details.

Preview your proposed design.

Check the estimated price and delivery date.

Confirm your order.

Track your dress until delivery.

Additional homepage sections
Include:

Featured dress inspirations.

Popular fabrics and styles.

Why choose ATELIER?

A call-to-action section encouraging customers to create their own designs.

Footer with contact information, FAQs, privacy policy, terms, and help.

6. CORE FEATURE: AI DRESS CUSTOMIZATION STUDIO
This is the most important part of the application.

When a customer clicks "Start Designing", open an interactive dress customization studio.

The studio should support both manual customization and natural-language AI-assisted customization.

A. Customer profile and age group
Allow customers to select an age group:

Children.

Teenagers.

Adults.

Do not assume that age alone determines body measurements or size.

B. Dress category
Allow customers to choose:

Traditional.

Western.

Indo-Western.

Casual.

Party Wear.

Other.

The selection should influence the available styles and design options.

C. Dress type
Provide relevant options, including:

Saree-inspired outfits.

Kurtis and kurtas.

Anarkali dresses.

Lehengas.

Gowns.

Frocks.

Dresses.

Tops and skirts.

Shirts and trousers.

Other custom designs.

Organize these options sensibly and allow customers to describe a different dress if their preferred style is not listed.

D. Size and measurements
Provide two options:

Option 1: Standard size

XS.

S.

M.

L.

XL.

XXL.

Custom size.

Option 2: Custom measurements

Allow customers to enter relevant measurements, such as:

Chest or bust.

Waist.

Hip.

Shoulder.

Sleeve length.

Dress length.

Other measurements relevant to the selected garment.

Only request measurements relevant to the selected dress.

Allow customers to save measurements to their profile with their consent and edit them later.

Clearly explain that measurements must be verified before production.

Treat body measurements as private information and restrict access to authorized personnel who need them for the order.

E. Color selection
Provide a visual color palette with selectable swatches.

Include colors such as:

Black.

White.

Red.

Blue.

Pink.

Purple.

Green.

Yellow.

Beige.

Maroon.

Pastel shades.

Custom color.

Allow customers to select a primary color and, where appropriate, additional colors.

F. Design and style selection
Provide selectable style options, including:

Minimalist.

Floral.

Traditional embroidery.

Modern.

Elegant.

Festive.

Contemporary.

Custom pattern.

Allow customers to specify additional details such as neckline, sleeves, silhouette, embellishments, embroidery, borders, and other garment-specific features.

Only show relevant options for the selected garment.

G. Fabric selection
Display fabric options as visual cards with images, descriptions, and estimated price categories.

Examples:

Cotton.

Silk.

Cotton silk.

Georgette.

Chiffon.

Satin.

Linen.

Velvet.

Organza.

Other available fabrics.

For each fabric, display its characteristics, availability, and price contribution when known.

Do not promise that a fabric is available unless the inventory data confirms it.

H. Additional requirements
Provide an optional text field where customers can describe:

Unique design preferences.

Embroidery details.

Sleeve modifications.

Neckline changes.

Special occasions.

Preferred fit.

Other customization instructions.

Allow customers to upload a reference image if the application environment supports image uploads.

Reference images should guide the proposed design rather than automatically imply that an existing garment can be reproduced exactly.

7. NATURAL-LANGUAGE AI DESIGN ASSISTANT
Create an AI-powered assistant inside the customization studio.

The customer should be able to describe a dress in ordinary language without having to understand fashion terminology.

Example customer prompt:

"Design an elegant dark blue Anarkali dress for a family function. Use soft georgette fabric, subtle silver embroidery, three-quarter sleeves, a round neckline, and a flowing silhouette. Keep the design elegant and affordable."

The assistant should:

Understand the customer's request.

Extract the dress type, color, fabric, design, measurements or size, and additional preferences when provided.

Organize the extracted details into structured customization fields.

Ask follow-up questions when essential information is missing.

Allow the customer to edit the extracted specifications.

Generate or update a proposed visual design.

Calculate an estimated price using available pricing rules.

Estimate the delivery date using available production and delivery information.

Explain any unavailable options or limitations.

Provide an editable summary of the interpreted requirements.

Include an "Apply Design" button so customers can transfer the AI's suggestions into the customization form.

Customers must remain in control. AI-generated details should be editable before ordering.

AI design generation
Integrate an image-generation capability if the selected development environment supports it.

The system should generate a proposed dress visualization based on the customer's structured requirements and natural-language description.

The generated image should reflect the selected dress type, color, fabric appearance, style, and other specified details as closely as possible.

If a suitable image-generation service is unavailable, build a functional fallback using garment illustrations, selectable design templates, and visual customization options.

Clearly distinguish generated or illustrative previews from photographs of actual finished garments.

Do not pretend that a real AI model has generated an image when the application is only displaying a preset image.

8. DRESS PREVIEW PAGE
After customization, display a dedicated design preview page.

Include:

Large dress preview.

Selected dress category and type.

Color and fabric.

Design and style.

Size or measurements.

Additional customization details.

Estimated price.

Expected delivery date.

Edit Design button.

Regenerate Preview button, if image generation is supported.

Save Design button.

Continue to Order button.

Allow customers to return to the customization studio without losing their selections.

Display a clear message:

"This is a proposed design preview. The final garment may differ slightly because of fabric characteristics, lighting, tailoring, and production limitations."

Do not use a generic static image as if it were the customer's uniquely generated design.

9. TRANSPARENT PRICE ESTIMATION
Build a pricing engine that calculates an estimated dress price from the actual customization selections.

The calculation should be based on configurable pricing rules, such as:

Base stitching or garment price.

Fabric cost.

Fabric quantity.

Design complexity.

Embroidery or embellishment cost.

Customization charges.

Additional tailoring charges.

Applicable delivery charges.

Applicable taxes, if configured.

Use this general formula:

Estimated Total = Base Garment Cost + Fabric Cost + Design Charges + Customization Charges + Delivery Charges + Applicable Taxes

Each component must be configurable rather than hard-coded into the interface.

Display a transparent price breakdown so customers understand how the estimate was calculated.

Update the estimate when customers change relevant options.

If exact measurements, fabric quantities, vendor prices, or other information are unavailable, state the assumptions used.

Distinguish the estimated price from a confirmed quotation. Where vendor approval is necessary, make that requirement clear before final order confirmation.

Never show fabricated prices as verified vendor prices.

10. DELIVERY-DATE ESTIMATION
Estimate the expected delivery date using available information, including:

Estimated production duration.

Tailor or vendor availability.

Fabric availability.

Order queue.

Quality-check duration.

Shipping duration.

Display the estimated date or delivery window before the customer places the order.

If sufficient information is unavailable, show a clearly labelled provisional estimate or explain that confirmation is required.

Allow authorized vendors or tailors to update production estimates when circumstances change.

If a delivery estimate changes after an order is placed, show the updated date and notify the customer when notification functionality is available.

11. USER REGISTRATION AND LOGIN
Implement customer registration and login.

Include:

Name.

Email address.

Phone number, if required.

Password or supported secure authentication.

Delivery address.

Saved designs.

Saved measurements, with consent.

Include appropriate validation, loading states, error messages, logout functionality, and password recovery where supported.

Do not store passwords in plain text.

Customers should be able to browse available designs before creating an account, but authentication should be required for actions that need a persistent personal account, such as placing an order.

12. ORDER PLACEMENT AND PAYMENT
After the customer approves the design, open the order confirmation page.

Display:

Dress preview.

Finalized customization details.

Price breakdown.

Delivery address.

Estimated delivery date.

Applicable cancellation or modification terms.

Payment options.

Allow customers to confirm the order and proceed to payment.

Integrate a payment gateway if credentials and a supported integration are available.

Use sandbox or test mode for demonstrations when appropriate.

If live payment integration is unavailable, implement a clearly labelled simulated payment flow. Never represent a simulated payment as a real transaction.

Generate a unique order ID after successful order creation.

Display an order confirmation page with the order ID, order details, estimated delivery date, and current status.

Prevent accidental duplicate orders caused by repeated clicks or payment retries.

13. CUSTOMER ORDER TRACKING
Create a "My Orders" dashboard.

Display each order with:

Order ID.

Dress thumbnail.

Dress type.

Order date.

Estimated delivery date.

Order amount.

Payment status.

Current order status.

Use a visual progress tracker with stages such as:

Order Placed.

Order Confirmed.

Fabric and Materials Prepared.

Cutting and Stitching.

Quality Check.

Ready for Dispatch.

Shipped.

Out for Delivery.

Delivered.

Allow authorized users to update the relevant statuses.

Show only valid status transitions, and record the time of each update.

Support cancellation or modification requests according to configurable order policies.

Do not allow customers to mark their own orders as delivered.

14. TAILOR AND DESIGNER DASHBOARD
Build a separate dashboard for tailors and designers.

Include:

Assigned orders.

Order specifications.

Customer-approved design previews.

Relevant measurements.

Fabric requirements.

Additional instructions.

Production deadlines.

Current status.

Progress updates.

Completed orders.

Allow authorized tailors to update production progress and indicate when an order requires clarification.

Provide a structured order specification sheet that can be viewed or printed to reduce misunderstandings between customers and production staff.

Protect customers' personal information and restrict access to assigned orders.

15. VENDOR DASHBOARD
Build a vendor dashboard with:

Product and garment management.

Fabric inventory.

Available colors and materials.

Configurable prices.

Production capacity.

Incoming orders.

Order assignment.

Estimated production duration.

Order status management.

Customer-approved design specifications.

Vendors should be able to update availability and pricing without modifying the underlying application code.

Changes to prices should be handled carefully so that existing confirmed orders retain their agreed pricing unless a documented order modification is approved.

16. DELIVERY PARTNER DASHBOARD
Create a simple delivery dashboard that allows authorized delivery partners to:

View assigned deliveries.

View the order reference.

Access the delivery address and necessary contact details.

Update pickup status.

Update transit status.

Mark an order as delivered.

Record delivery completion time.

Restrict delivery partners to information required for their assigned deliveries.

Do not expose unnecessary customer measurements, saved designs, or other private account information.

17. ADMINISTRATOR DASHBOARD
Create an administrator dashboard with:

Total registered customers.

Total vendors and tailors.

Total orders.

Orders awaiting confirmation.

Orders in production.

Orders ready for dispatch.

Completed orders.

Cancelled orders.

Revenue summaries based on recorded transactions.

Inventory and availability summaries.

Provide management tools for:

Users and roles.

Vendor and tailor accounts.

Product categories.

Fabrics and materials.

Pricing rules.

Orders and assignments.

Delivery settings.

Configurable business policies.

Implement appropriate authorization so only administrators can access administrative functions.

Revenue figures must be calculated from recorded financial data rather than estimated dress prices alone.

18. DATABASE AND BACKEND
Build a suitable backend and persistent database if the chosen platform supports them.

Create appropriate data structures for:

Users.

Roles and permissions.

Customer profiles.

Saved measurements.

Dress categories.

Customization options.

Fabrics and inventory.

Design sessions.

Generated or uploaded design references.

Pricing rules.

Orders.

Order specifications.

Payments.

Production assignments.

Order status history.

Delivery assignments.

Notifications.

Maintain relationships between customers, designs, orders, vendors, tailors, payments, and deliveries.

Ensure that saved designs and orders remain available after refreshing the page or logging out and back in.

If the platform only supports a frontend prototype, clearly identify the simulated components and structure the application so a real backend can be integrated later.

Do not create nonfunctional fake integrations or claim that data is stored permanently when it is not.

19. SECURITY AND DATA PRIVACY
Implement:

Secure authentication.

Role-based authorization.

Input validation.

Appropriate error handling.

Protected customer measurements.

Restricted access to delivery addresses.

Secure handling of payment information.

Safe handling of uploaded images.

Protection against unauthorized order modification.

Never expose API keys, secret credentials, or private configuration values in frontend code.

Use secure server-side integrations for services that require secret credentials.

Collect only information necessary to provide the service.

20. NOTIFICATIONS
Where supported, provide notifications for:

Order confirmation.

Payment result.

Production started.

Production completed.

Dispatch.

Delivery updates.

Changes to the estimated delivery date.

Order completion.

Provide an in-app notification area.

Integrate email or SMS notifications only when the required services are configured.

If external notifications are not configured, provide an in-app demonstration rather than claiming that an email or SMS was sent.

21. APPLICATION NAVIGATION
Implement the following customer journey:

Open ATELIER → Register/Login → Explore Styles → Choose or Describe a Dress → Customize Requirements → Preview Design → Review Estimated Price → Review Expected Delivery Date → Confirm Order → Payment → Order Tracking → Delivery.

Ensure that every step is connected to the next.

Provide clear navigation back to previous steps without losing entered information.

22. TECHNICAL IMPLEMENTATION
Choose a suitable technology stack supported by the app-building environment.

Prioritize:

Maintainable application architecture.

Responsive design.

Reusable components.

Persistent data where supported.

Secure authentication.

Clear separation of customer, vendor, tailor, delivery, and administrator functions.

Reliable form validation.

Useful loading, success, and error states.

Do not require a particular programming language or framework if the platform has a more appropriate supported solution.

If third-party AI, payment, authentication, or database services are needed, explain which credentials or configuration steps are required.

Do not expose secret credentials or require live payment credentials to demonstrate the basic application.

23. DEMONSTRATION DATA
Populate the application with realistic sample data so it can be demonstrated immediately.

Include:

Several dress categories.

Multiple dress styles.

Different fabrics and colors.

Configurable sample pricing rules.

Example customization specifications.

Example orders at different production stages.

Example vendor and tailor assignments.

Example delivery statuses.

Clearly label demonstration data and simulated transactions.

Provide a way to reset demonstration data where the environment supports it.

Do not present sample vendor availability, prices, delivery dates, or transaction records as real-world verified information.

24. TESTING AND ACCEPTANCE CRITERIA
Before considering the application complete, verify the following:

A customer can register and log in.

A customer can choose a dress category and type.

A customer can select colors, fabrics, styles, and sizes.

A customer can enter custom measurements when relevant.

A customer can describe a dress in natural language.

The AI assistant can process the prompt when a real AI integration is configured.

The customer can edit the resulting specifications.

The application displays an appropriate dress preview.

The price estimate responds to customization changes.

The delivery estimate uses the available scheduling information.

The customer can save a design.

The customer can place an order.

The payment flow clearly distinguishes real payments from simulations.

The customer can track the order.

An authorized tailor can view assigned specifications and update production status.

An authorized vendor can manage relevant products, inventory, and orders.

An authorized delivery partner can update assigned deliveries.

The administrator can manage the application.

Customer data is protected by appropriate access controls.

Navigation, validation, error handling, and responsive layouts work correctly.

Test the main customer journey from beginning to end.

Fix broken buttons, invalid navigation, inconsistent calculations, and avoidable errors before presenting the finished application.

25. FINAL DELIVERABLE
Deliver a complete, polished ATELIER application that demonstrates the full customized dress-ordering experience.

The final application should include:

A premium fashion-focused interface.

A functional dress customization studio.

Natural-language AI-assisted customization.

Dress design previews.

Transparent estimated pricing.

Expected delivery-date estimation.

Customer registration and login.

Saved designs.

Order confirmation and payment handling.

Customer order tracking.

Tailor and vendor dashboards.

Delivery management.

Administrator controls.

Persistent data where supported.

Demonstration data and a tested end-to-end workflow.

Most importantly, prioritize the core innovation: helping a customer turn an idea in their mind into a proposed dress design, understand its estimated cost and delivery timeline, and confidently proceed with an order.

Build the application now. Do not stop at describing the architecture, generating a plan, or showing a static design. Implement the supported functionality, identify any external configuration required, and clearly explain any limitations that prevent a feature from working fully.

This project was built with Lovable.

Build with Lovable
Continue developing this project in the Lovable editor.

Ship faster: describe what you want to build and Lovable handles the code.
Stay in sync: every change made in Lovable is committed straight to this repository.
Full ownership: this code is yours. Push to main on GitHub and your changes sync back into Lovable, ready for your next prompt.
