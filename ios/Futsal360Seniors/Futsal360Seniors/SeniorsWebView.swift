import SwiftUI
import UIKit
import WebKit

enum SeniorsAppConfig {
    /// Change this while testing on a Mac before the site is published.
    /// Example: http://127.0.0.1:3000/seniors/app
    static let startURL = URL(string: "https://bristolfutsalleague.uk/seniors/app")!
}

struct SeniorsWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 12 / 255, green: 17 / 255, blue: 24 / 255, alpha: 1)
        webView.load(URLRequest(url: SeniorsAppConfig.startURL))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            if allowed(url) {
                decisionHandler(.allow)
                return
            }
            decisionHandler(.cancel)
        }

        private func allowed(_ url: URL) -> Bool {
            guard let host = url.host?.lowercased() else {
                return url.scheme == "about"
            }
            return host == "bristolfutsalleague.uk"
                || host == "www.bristolfutsalleague.uk"
                || host == "bristol-youth-futsal-league.vercel.app"
                || host == "127.0.0.1"
                || host == "localhost"
        }
    }
}
