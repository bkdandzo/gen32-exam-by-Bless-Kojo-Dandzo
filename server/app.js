import express from "express";
import cors from "cors";

// The Express app. The Fabric model is passed in, so the tests can give it a fake one.
export function createApp(Fabric, { clientUrl } = {}) {
    const app = express();

    app.use(cors({ origin: clientUrl || false }));
    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET /api/fabrics?status=imported&inStock=true   newest first
    app.get("/api/fabrics", async (req, res, next) => {
        try {
            const { status, inStock } = req.query;
            const filter = {};
            if (status !== undefined) {
                if (typeof status !== "string") {
                    return res.status(400).json({ error: "Invalid status" });
                }
                filter.status = status;
            }
            if (inStock !== undefined) {
                if (inStock !== "true" && inStock !== "false") {
                    return res.status(400).json({ error: "Invalid inStock filter" });
                }
                filter.inStock = inStock === "true";
            }
            const fabric = await Fabric.find(filter).sort({ createdAt: -1 });
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    app.get("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findById(req.params.id);
            if (!fabric) return res.status(404).json({ error: "Fabric not found" });
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // Only name, price, status and inStock may be set by the client
    app.post("/api/fabrics", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body;
            const fabric = await Fabric.create({ name, price, status, inStock });
            res.status(201).json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // PATCH /api/fabrics/:id/stock   body: { inStock: false }
    app.patch("/api/fabrics/:id/stock", async (req, res, next) => {
        try {
            const { inStock } = req.body;
            if (typeof inStock !== "boolean") {
                return res.status(400).json({ error: "inStock must be a boolean" });
            }
            const fabric = await Fabric.findByIdAndUpdate(
                req.params.id,
                { inStock },
                { new: true, runValidators: true }
            );
            if (!fabric) return res.status(404).json({ error: "Fabric not found" });
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    app.delete("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findByIdAndDelete(req.params.id);
            if (!fabric) return res.status(404).json({ error: "Fabric not found" });
            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    app.use((req, res) => {
        res.status(404).json({ error: "Route not found" });
    });

    app.use((error, req, res, next) => {
        if (error.type === "entity.parse.failed") {
            return res.status(400).json({ error: "Invalid JSON" });
        }
        if (error.name === "CastError") {
            return res.status(400).json({ error: "Invalid id" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: "Server error" });
    });

    return app;
}
