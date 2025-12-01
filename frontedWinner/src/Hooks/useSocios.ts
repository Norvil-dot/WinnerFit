import { useEffect, useState } from "react";
import { Socio } from "../types";
import { useAuth } from "../Context/AuthContext";
export function useSocios() {
    const { token, logout } = useAuth();
    const [socios, setSocios] = useState<Socio[]>([]);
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

    const fetchSocios = async () => {
        // No intentar cargar si no hay token
        if (!token) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/socio", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar socios");
                return res.json();
            })
            .then(data => setSocios(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchSocios();
    }, [token]); // Agregar token como dependencia

    // ELIMINAR socio (DELETE)
    const deleteSocio = (idSocio: number) => {
        setLoading(true);
        setError(null);

        fetch(`http://localhost:8080/backendWinner/socio/${idSocio}`,
            withAuthHeaders({ method: "DELETE" }))

            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar socio");
                return;
            })
            .then(() => {
                setSocios(prev => prev.filter(s => s.idSocio !== idSocio));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    // AGREGAR un nuevo socio (POST)
    const agregarSocio = async (nuevoSocio: Socio) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/socio",
                withAuthHeaders({
                    method: "POST",
                    body: JSON.stringify(nuevoSocio),
                }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar socio");
            //await fetchSocios(); // Refresca la lista
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };

    // ACTUALIZAR socio (PUT)
    const actualizarSocio = async (datosActualizados: Socio) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/socio",
                withAuthHeaders({
                    method: "PUT",
                    body: JSON.stringify(datosActualizados),
                }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al actualizar socio");

            //const data = await response.json();
            //await fetchSocios(); // Refresca la lista

            //return data;
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
            return { actualizado: false, mensaje: e.message || "Error desconocido" };
        } finally {
            setLoading(false);
        }
    };
    return { socios, loading, error, fetchSocios, deleteSocio, agregarSocio, actualizarSocio };
}
