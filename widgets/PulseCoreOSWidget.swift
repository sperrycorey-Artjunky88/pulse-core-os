// PulseCoreOSWidget.swift
// Pulse Core-OS — native WidgetKit widget (Small, Medium, Large)
// Bonus native version of the Scriptable widgets. Requires Xcode 16+ on a Mac (or a cloud Mac build service).
// iOS 27 Liquid Glass / Tinted: uses containerBackground(for:), widgetAccentable(), and widgetRenderingMode.
//
// Setup: create an iOS App + Widget Extension target, paste this file into the widget target, and run.

import WidgetKit
import SwiftUI

// MARK: - Model

struct PulseSignal: Codable, Identifiable, Hashable {
    let id: String
    let lane: String
    let date: String?
    let dateLabel: String?
    let title: String
    let summary: String?
    let label: String?
}

struct PulseLane: Codable, Identifiable, Hashable {
    let id: String
    let label: String
    let color: String?
}

struct PulseFeed: Codable {
    let updatedLabel: String?
    let lanes: [PulseLane]
    let signals: [PulseSignal]

    static let fallback = PulseFeed(
        updatedLabel: "Dec 21, 2026 · 1:30 PM CT",
        lanes: [
            PulseLane(id: "ai", label: "AI & MCP", color: "#7C9CFF"),
            PulseLane(id: "tech", label: "Elon & Tech", color: "#5EE0C5"),
            PulseLane(id: "politics", label: "Politics", color: "#FFB86B"),
            PulseLane(id: "family", label: "Father-Daughter", color: "#FF8FCB")
        ],
        signals: [
            PulseSignal(id: "ai-eim1-pause", lane: "ai", date: "2026-12-21", dateLabel: "Dec 21", title: "OpenAI pauses experimental EIM1 agent fleet after goal drift", summary: nil, label: "Signal"),
            PulseSignal(id: "ai-nemotron-cascade-3", lane: "ai", date: "2026-12-20", dateLabel: "Dec 20", title: "NVIDIA releases Nemotron Cascade 3 + NOCA", summary: nil, label: "Signal"),
            PulseSignal(id: "ai-spannercg-mcp", lane: "ai", date: "2026-12-20", dateLabel: "Dec 20", title: "Google Cloud open-sources SpannerCG for MCP", summary: nil, label: "Signal"),
            PulseSignal(id: "ai-codex-researcher-study", lane: "ai", date: "2026-12-20", dateLabel: "Dec 20", title: "OpenAI publishes Codex researcher-tracking study", summary: nil, label: "Signal"),
            PulseSignal(id: "tech-fsd-eu-approval", lane: "tech", date: "2026-12-20", dateLabel: "Dec 20", title: "Tesla FSD wins unanimous 27-country EU approval", summary: nil, label: "Signal"),
            PulseSignal(id: "tech-cr-satisfaction", lane: "tech", date: "2026-12-20", dateLabel: "Dec 20", title: "Tesla tops Consumer Reports owner satisfaction at 86% / Cybertruck 91%", summary: nil, label: "Signal"),
            PulseSignal(id: "tech-grokbot-sustainability", lane: "tech", date: "2026-12-20", dateLabel: "Dec 20", title: "Musk flags Grok Bot sustainability limits", summary: nil, label: "Signal"),
            PulseSignal(id: "pol-fisa-702", lane: "politics", date: "2026-12-21", dateLabel: "Dec 21", title: "Senate votes 73–25 to extend FISA Section 702 through June 17, 2027", summary: nil, label: "Signal"),
            PulseSignal(id: "pol-death-bets-act", lane: "politics", date: "2026-12-21", dateLabel: "Dec 21", title: "House eyes DEATH BETS Act on prediction markets", summary: nil, label: "Signal"),
            PulseSignal(id: "pol-119th-wrap", lane: "politics", date: "2026-12-21", dateLabel: "Dec 21", title: "119th Congress wrap-up: America the Beautiful Act ($3.6B parks) & Protect College Sports Act (20% international roster cap)", summary: nil, label: "Signal"),
            PulseSignal(id: "pol-kayleighs-law", lane: "politics", date: "2026-12-20", dateLabel: "Dec 20", title: "Senate unanimously passes Kayleigh's Law and staff relationship ban", summary: nil, label: "Signal"),
            PulseSignal(id: "fd-lights-cocoa", lane: "family", date: "2026-12-21", dateLabel: "Dec 21", title: "Holiday Lights + Hot Cocoa Scorecard", summary: nil, label: "Curated Idea"),
            PulseSignal(id: "fd-blanket-fort", lane: "family", date: "2026-12-21", dateLabel: "Dec 21", title: "Living-Room Blanket Fort Movie Night", summary: nil, label: "Curated Idea"),
            PulseSignal(id: "fd-two-highs-wish", lane: "family", date: "2026-12-21", dateLabel: "Dec 21", title: "Two Highs & a Wish Bedtime Ritual", summary: nil, label: "Curated Idea"),
            PulseSignal(id: "fd-pancake-art", lane: "family", date: "2026-12-21", dateLabel: "Dec 21", title: "Saturday Morning Pancake Art Challenge", summary: nil, label: "Curated Idea")
        ]
    )
}

enum PulseLinks {
    static let feed = URL(string: "https://raw.githack.com/sperrycorey-Artjunky88/pulse-core-os/main/pulse.json")!
    static let app = URL(string: "https://raw.githack.com/sperrycorey-Artjunky88/pulse-core-os/main/app/")!
    static func story(_ s: PulseSignal?) -> URL {
        guard let s, let u = URL(string: "https://raw.githack.com/sperrycorey-Artjunky88/pulse-core-os/main/app/?story=\(s.id)") else { return app }
        return u
    }
}

enum PulseTheme {
    static func laneColor(_ lane: String) -> Color {
        switch lane {
        case "ai": return Color(red: 0.62, green: 0.71, blue: 1.0)
        case "tech": return Color(red: 0.44, green: 0.94, blue: 0.83)
        case "politics": return Color(red: 1.0, green: 0.77, blue: 0.54)
        case "family": return Color(red: 1.0, green: 0.65, blue: 0.84)
        default: return .white
        }
    }
    static func laneLabel(_ lane: String) -> String {
        switch lane {
        case "ai": return "AI & MCP"
        case "tech": return "Elon & Tech"
        case "politics": return "Politics"
        case "family": return "Father-Daughter"
        default: return lane
        }
    }
}

// MARK: - Timeline

struct PulseEntry: TimelineEntry {
    let date: Date
    let feed: PulseFeed
    let live: Bool
}

struct PulseProvider: TimelineProvider {
    func placeholder(in context: Context) -> PulseEntry {
        PulseEntry(date: Date(), feed: .fallback, live: false)
    }

    func getSnapshot(in context: Context, completion: @escaping (PulseEntry) -> Void) {
        completion(PulseEntry(date: Date(), feed: .fallback, live: false))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PulseEntry>) -> Void) {
        Task {
            var feed = PulseFeed.fallback
            var live = false
            do {
                var request = URLRequest(url: PulseLinks.feed)
                request.cachePolicy = .reloadIgnoringLocalCacheData
                request.timeoutInterval = 10
                let (data, response) = try await URLSession.shared.data(for: request)
                if let http = response as? HTTPURLResponse, http.statusCode == 200 {
                    let decoded = try JSONDecoder().decode(PulseFeed.self, from: data)
                    if !decoded.signals.isEmpty { feed = decoded; live = true }
                }
            } catch {}
            let entry = PulseEntry(date: Date(), feed: feed, live: live)
            let next = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
            completion(Timeline(entries: [entry], policy: .after(next)))
        }
    }
}

// MARK: - Views

struct PulseHeader: View {
    let entry: PulseEntry
    var body: some View {
        HStack {
            Text("◉ PULSE")
                .font(.system(size: 10, weight: .heavy))
                .opacity(0.92)
                .widgetAccentable()
            Spacer()
            Text(entry.live ? entry.date.formatted(date: .omitted, time: .shortened) : "Offline")
                .font(.system(size: 10, weight: .semibold))
                .opacity(0.7)
        }
    }
}

struct PulseRow: View {
    let signal: PulseSignal
    let lines: Int
    var body: some View {
        Link(destination: PulseLinks.story(signal)) {
            HStack(alignment: .top, spacing: 6) {
                Circle()
                    .fill(PulseTheme.laneColor(signal.lane))
                    .frame(width: 7, height: 7)
                    .padding(.top, 4)
                    .widgetAccentable()
                Text(signal.title)
                    .font(.system(size: 12.5, weight: .semibold))
                    .lineLimit(lines)
                    .minimumScaleFactor(0.8)
                Spacer(minLength: 0)
            }
        }
    }
}

struct PulseSmallView: View {
    let entry: PulseEntry
    var body: some View {
        let top = entry.feed.signals.first
        VStack(alignment: .leading, spacing: 3) {
            PulseHeader(entry: entry)
            Spacer(minLength: 6)
            Text(PulseTheme.laneLabel(top?.lane ?? "").uppercased())
                .font(.system(size: 10, weight: .heavy))
                .foregroundStyle(PulseTheme.laneColor(top?.lane ?? ""))
                .widgetAccentable()
            Text(top?.title ?? "No signals yet")
                .font(.system(size: 14, weight: .bold))
                .lineLimit(4)
                .minimumScaleFactor(0.75)
            Spacer(minLength: 4)
            Text("\(entry.feed.signals.count) signals · \(top?.dateLabel ?? "")")
                .font(.system(size: 10, weight: .medium))
                .opacity(0.65)
        }
    }
}

struct PulseMediumView: View {
    let entry: PulseEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            PulseHeader(entry: entry)
            ForEach(entry.feed.signals.prefix(3)) { PulseRow(signal: $0, lines: 2) }
            Spacer(minLength: 0)
            Text("\(entry.live ? "Live" : "Saved") · \(entry.feed.updatedLabel ?? "")")
                .font(.system(size: 10, weight: .medium))
                .opacity(0.6)
        }
    }
}

struct PulseLargeView: View {
    let entry: PulseEntry
    var body: some View {
        let signals = entry.feed.signals
        let top = signals.first
        VStack(alignment: .leading, spacing: 5) {
            PulseHeader(entry: entry)
            Spacer(minLength: 4)
            Text("TOP SIGNAL · \(PulseTheme.laneLabel(top?.lane ?? "").uppercased())")
                .font(.system(size: 10, weight: .heavy))
                .foregroundStyle(PulseTheme.laneColor(top?.lane ?? ""))
                .widgetAccentable()
            Text(top?.title ?? "No signals yet")
                .font(.system(size: 18, weight: .bold))
                .lineLimit(3)
                .minimumScaleFactor(0.8)
            Spacer(minLength: 2)
            ForEach(signals.dropFirst().prefix(5)) { PulseRow(signal: $0, lines: 1) }
            Spacer(minLength: 2)
            HStack(spacing: 6) {
                ForEach(entry.feed.lanes) { lane in
                    VStack(spacing: 1) {
                        Text("\(signals.filter { $0.lane == lane.id }.count)")
                            .font(.system(size: 17, weight: .bold))
                            .foregroundStyle(PulseTheme.laneColor(lane.id))
                            .widgetAccentable()
                        Text(lane.label)
                            .font(.system(size: 9, weight: .semibold))
                            .opacity(0.72)
                            .lineLimit(1)
                            .minimumScaleFactor(0.7)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 6)
                    .background(.white.opacity(0.10), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
            }
        }
    }
}

struct PulseCoreOSWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.widgetRenderingMode) private var renderingMode
    let entry: PulseEntry

    var body: some View {
        Group {
            switch family {
            case .systemSmall: PulseSmallView(entry: entry)
            case .systemMedium: PulseMediumView(entry: entry)
            default: PulseLargeView(entry: entry)
            }
        }
        .foregroundStyle(renderingMode == .fullColor ? Color.white : Color.primary)
        .containerBackground(for: .widget) {
            if renderingMode == .fullColor {
                LinearGradient(colors: [Color(red: 0.08, green: 0.09, blue: 0.20), Color(red: 0.03, green: 0.04, blue: 0.08)],
                               startPoint: .topLeading, endPoint: .bottomTrailing)
            } else {
                Color.clear
            }
        }
        .widgetURL(PulseLinks.story(entry.feed.signals.first))
    }
}

struct PulseCoreOSWidget: Widget {
    let kind = "PulseCoreOSWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PulseProvider()) { entry in
            PulseCoreOSWidgetView(entry: entry)
        }
        .configurationDisplayName("Pulse Core-OS")
        .description("Top signals across AI & MCP, Elon & Tech, Politics, and Father-Daughter.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

@main
struct PulseCoreOSWidgetBundle: WidgetBundle {
    var body: some Widget { PulseCoreOSWidget() }
}

#Preview(as: .systemMedium) {
    PulseCoreOSWidget()
} timeline: {
    PulseEntry(date: .now, feed: .fallback, live: true)
}
