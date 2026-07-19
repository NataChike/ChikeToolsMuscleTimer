import Link from "next/link";

export default function Footer() {
    return (
        <>
            <footer className="border-top bg-light">
                <div className="container d-flex flex-column flex-md-row justify-content-center align-items-center">
                    <Link href="/privacy-policy" className="text-decoration-none mx-2 my-1">プライバシーポリシー</Link>
                    <Link href="/terms" className="text-decoration-none mx-2 my-1">利用規約</Link>
                </div>
                <div className="text-center mt-1">
                    <small>© 2025 chiketools.com</small>
                </div>
            </footer>
        </>
    )
}