import { useEffect, useState } from "react";
import { useAuth } from '../Context/AuthContext';
import { Pago } from "../types"; // Usa tu tipo combinado, ver abajo


export function usePagos() {
    const { token, logout } = useAuth();
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const withAuthHeaders = (options: RequestInit = {}): RequestInit => {
        return {
            ...options, // Mantiene los headers originales
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        };
    };

    const handleUnauthorized = (res: Response) => {
        if (res.status === 401) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
    };

    const fetchPagos = async () => {
        // No intentar cargar si no hay token
        if (!token) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/pago", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar pagos");
                return res.json();
            })
            .then(data => setPagos(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };



    useEffect(() => {
        fetchPagos();
    }, [token]); // Agregar token como dependencia

    


    // AGREGAR un nuevo pago (POST)
    const agregarPago = async (nuevoPago: Pago) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/pago",
                withAuthHeaders({
                    method: "POST",
                    body: JSON.stringify(nuevoPago),
                }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar pago");
            //await fetchPagos(); // Refresca la lista
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };

    // ACTUALIZAR pago (PUT)
    const actualizarPago = async (datosActualizados: Pago) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/pago",
                withAuthHeaders({
                    method: "PUT",
                    body: JSON.stringify(datosActualizados),
                }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al actualizar pago");

            //const data = await response.json();
            //await fetchPagos(); // Refresca la lista

            //return data;
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
            return { actualizado: false, mensaje: e.message || "Error desconocido" };
        } finally {
            setLoading(false);
        }
    };

    return { pagos, loading, error, fetchPagos, agregarPago, actualizarPago };
}