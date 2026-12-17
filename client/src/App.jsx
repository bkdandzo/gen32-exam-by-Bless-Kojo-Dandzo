import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="card rounded-lg p-4 shadow-md">
            <h3>{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span>{fabric.status}</span>
            {!fabric.inStock && (
                <span className="ml-2 rounded-full bg-red-100 px-2 py-1 text-sm text-red-800">Sold out</span>
            )}
            <div>
                <button disabled={!fabric.inStock} onClick={() => onAdd(fabric)}
                    className="disabled:opacity-50">
                    Add to basket
                </button>
                <button aria-label={"Delete " + fabric.name} onClick={() => onDelete(fabric)}>
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        async function load() {
            setLoading(true);
            setError("");
            try {
                const data = await api.getFabric();
                if (active) setFabric(data);
            } catch {
                if (active) setError("Could not load fabrics");
            } finally {
                if (active) setLoading(false);
            }
        }
        load();
        return () => {
            active = false;
        };
    }, [api]);

    function addToBasket(item) {
        setBasket((lines) => {
            const existing = lines.find((line) => line.fabric._id === item._id);
            if (!existing) return [...lines, { fabric: item, yards: 1 }];

            return lines.map((line) =>
                line === existing ? { ...line, yards: line.yards + 1 } : line
            );
        });
    }

    async function addFabric(event) {
        event.preventDefault();
        const cleanName = name.trim();
        if (!cleanName) return;

        const created = await api.addFabric({ name: cleanName, price: Number(price) });
        setFabric((items) => [created, ...items]);
        setName("");
        setPrice("");
    }

    async function deleteFabric(item) {
        await api.removeFabric(item._id);
        setFabric((items) => items.filter((entry) => entry._id !== item._id));
        setBasket((lines) => lines.filter((line) => line.fabric._id !== item._id));
    }

    const visible = filterFabric(fabric, search);

    return (
        <div>
            <h1>Kumasi Fabric Market</h1>

            <form onSubmit={addFabric}>
                <label htmlFor="fabric-name">Fabric name</label>
                <input id="fabric-name" value={name} onChange={(e) => setName(e.target.value)} />
                <label htmlFor="fabric-price">Price</label>
                <input id="fabric-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
                <button type="submit" disabled={loading}>Add fabric</button>
            </form>

            <div>
                <label htmlFor="search">Search fabrics</label>
                <input id="search" onChange={(e) => setSearch(e.target.value)} />
            </div>

            {loading && <p role="status">Loading...</p>}
            {error && <p role="alert">{error}</p>}
            {!loading && !error && visible.length === 0 && <p>No fabrics match your search.</p>}
            <ul id="fabric" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((item) => (
                    <FabricCard key={item._id} fabric={item} onAdd={addToBasket} onDelete={deleteFabric} />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>
                {basket.length === 0 && <p>Your basket is empty.</p>}
                <ul>
                    {basket.map((line) => (
                        <li key={line.fabric._id}>{line.fabric.name} x {line.yards} yd</li>
                    ))}
                </ul>
                <p>Total: {formatPrice(basketTotal(basket))}</p>
                <button onClick={() => setBasket([])}>Clear basket</button>
            </section>
        </div>
    );
}
