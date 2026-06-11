# Micro-Frontend Scaffold

This repository currently has a single Angular application with lazy-loaded domain routes for auth, admin, and shop.

The following scaffold is prepared for a future Native Federation split:

* Host shell: `federation.manifest.json`
* Admin remote: `admin`
* Shop remote: `shop`
* Shared singletons: Angular core/router plus the singleton auth, cart, product, and order services

The current code does not yet bootstrap separate deployable remotes. The scaffold exists so the app can be split without redesigning the domain state model.
