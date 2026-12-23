// The long-form material for the case-study pages. The home page only shows the
// short version from projects.ts; everything here is what the full page adds.

/** How a layer's small illustration draws its `items`. */
export type LayerVisual = "chips" | "stores" | "events" | "timeline";

/** One panel of the "how it's built" accordion. */
export type Layer = {
  label: string;
  value: string;
  tags: string[];
  body: string;
  points: string[];
  visual: LayerVisual;
  items: string[];
  /** Background photo; `position` keeps the subject in view when the card is slim. */
  image: { src: string; alt: string; position: string };
};

export type CodeExcerpt = {
  /** Path inside the repository, shown above the code. */
  file: string;
  href: string;
  lang: "php" | "python" | "ts";
  source: string;
};

export type DecisionWriteUp = {
  title: string;
  chose: string;
  over: string;
  cost: string;
  code?: CodeExcerpt;
};

export type Lesson = { title: string; body: string };

export type CaseStudy = {
  /** A few short paragraphs: what made the project hard. */
  problem: string[];
  layers: Layer[];
  decisions: DecisionWriteUp[];
  lessons: Lesson[];
};

const GH = "https://github.com/MohammedBentalb";

export const caseStudies: Record<string, CaseStudy> = {
  medix: {
    problem: [
      "A clinic runs on three kinds of data that live very different lives. Accounts change rarely, appointments change all day, and medical records must never be lost. Putting them in one application means one bad deploy or one slow query takes everything down.",
      "Splitting them creates the opposite problem: an action that touches all three, like deleting a user, can no longer be one database transaction. Something has to keep three databases in agreement without making the admin wait for all of them.",
    ],
    layers: [
      {
        label: "Services",
        value: "5 + client",
        tags: ["Symfony 8", "Laravel 13", "React 19"],
        body: "A Symfony gateway sits in front of everything. Discovery keeps the list of live services, and Users, Scheduling and Records each own one part of the clinic.",
        points: [
          "The gateway checks the JWT and the role of every request before forwarding it.",
          "Each service announces its own routes in a heartbeat every minute.",
          "A service silent for 90 seconds is marked unhealthy and gets no traffic.",
        ],
        visual: "chips",
        items: ["Gateway", "Discovery", "Users", "Scheduling", "Records", "Client"],
        image: { src: "/work/medix-layer-services.jpg", alt: "Five small lit pavilions on a dark plain at dusk, joined by glowing walkways.", position: "22% 50%" },
      },
      {
        label: "Databases",
        value: "1 per service",
        tags: ["PostgreSQL", "Redis"],
        body: "No service reads another service's tables. When Scheduling needs a name it keeps its own copy, so listing appointments never waits on Users.",
        points: [
          "Users, Scheduling and Records each have their own PostgreSQL database.",
          "Scheduling stores patient and doctor names next to each appointment.",
          "Redis holds the gateway's last good route table.",
        ],
        visual: "stores",
        items: ["Users", "Scheduling", "Records", "Route cache"],
        image: { src: "/work/medix-layer-databases.jpg", alt: "Three separate wooden archive cabinets, one drawer half open with warm light inside.", position: "50% 40%" },
      },
      {
        label: "Messaging",
        value: "RabbitMQ",
        tags: ["Events", "Outbox"],
        body: "When a change in one service matters to another, it travels as an event on RabbitMQ instead of a direct call, so a slow or stopped service never blocks the one that changed.",
        points: [
          "Users publishes on the users.events exchange.",
          "Scheduling and Discovery write events to an outbox table first.",
          "A failed publish is retried and marked failed after five attempts.",
        ],
        visual: "events",
        items: ["user.deleted", "user.name_updated", "appointment.booked", "appointment.deleted"],
        image: { src: "/work/medix-layer-messaging.jpg", alt: "Sealed letters travelling along a brass pneumatic tube in a dark post office.", position: "30% 40%" },
      },
      {
        label: "Consistency",
        value: "Eventual",
        tags: ["Choreography saga"],
        body: "Deleting a user only waits for the Users service. The other services catch up on their own a moment later, each reacting to the event before it.",
        points: [
          "No service coordinates the others; each one does its own part.",
          "Deletes are safe to repeat, so a duplicate event does no harm.",
        ],
        visual: "timeline",
        items: ["Users deletes the account and answers", "Scheduling removes the appointments", "Records removes the visits"],
        image: { src: "/work/medix-layer-consistency.jpg", alt: "A line of dark stone dominoes falling one after another under warm side light.", position: "55% 50%" },
      },
    ],
    decisions: [
      {
        title: "Routes come from the services, not the gateway",
        chose: "Each service announces its routes in its heartbeat. The gateway reads them from Discovery and keeps the last good table in Redis.",
        over: "A route file inside the gateway, which would need a gateway deploy for every new endpoint.",
        cost: "The gateway depends on Discovery at runtime, so the Redis fallback is what keeps traffic moving when Discovery is down.",
        code: {
          file: "medix-gateway-service/src/Registery/RouteRegistery.php",
          href: `${GH}/medix-gateway-service/blob/main/src/Registery/RouteRegistery.php`,
          lang: "php",
          source: `public function fetchFromDiscovery(){
    try{
        $url = rtrim($this->discoveryUrl, '/') . "/api/services";
        $response = $this->http->request('GET', $url, [
            'headers' => ['X-Internal-Token' => $this->internalToken],
            'timeout' => 5,
        ]);
        $routes = $this->flatten($response->toArray()['data'] ?? []);
        $this->redis->setex(self::CACHE_KEY, self::CACHE_TTL, json_encode($routes));
        return $routes;
    }catch(\\Throwable $e){
        $stale = $this->redis->get(self::CACHE_KEY);
        return $stale !== null ? json_decode($stale, true) : [];
    }
}`,
        },
      },
      {
        title: "Each service reacts, none of them coordinates",
        chose: "A choreography-based saga: every service listens for the event before it and does its own part.",
        over: "An orchestrator calling each service in turn, or a distributed transaction across three databases.",
        cost: "For a moment a deleted user's appointments still exist, and the full flow is spread across three codebases instead of one file.",
        code: {
          file: "medix-scheduling-service/app/Console/Commands/ConsumeUsersEvents.php",
          href: `${GH}/medix-scheduling-service/blob/main/app/Console/Commands/ConsumeUsersEvents.php`,
          lang: "php",
          source: `$channel->basic_consume('users.queue', '', callback: function($msg) use ($channel){
    $data = json_decode($msg->body, true);
    match ($msg->delivery_info['routing_key']) {
        'user.name_updated' => $this->changeNameAction->execute($data['payload']),
        'user.deleted' => $this->deleteUserAppointment->execute($data['payload']),
    };
    $channel->basic_ack($msg->delivery_info['delivery_tag']);
});`,
        },
      },
      {
        title: "Events go through an outbox",
        chose: "Write the event to an outbox table in the same transaction as the change, then publish it from a queued job.",
        over: "Publishing to RabbitMQ right after the commit, which loses the event if the broker is down at that moment.",
        cost: "An extra table and job, and delivery becomes at-least-once, so consumers must survive duplicates. Deletes do that naturally.",
        code: {
          file: "medix-scheduling-service/app/Actions/Events/DeleteUserAppointmentAction.php",
          href: `${GH}/medix-scheduling-service/blob/main/app/Actions/Events/DeleteUserAppointmentAction.php`,
          lang: "php",
          source: `DB::transaction(function() use ($payload) {
    $column = UserTypeEnum::PATIENT->value === $payload['role'] ? 'patientId' : 'doctorId';
    $appointments = Appointment::where($column, $payload['user_id'])->get();

    foreach ($appointments as $appointment) {
        OutboxEvent::create([
            'topic' => 'appointment.deleted',
            'payload' => ['appointment_id' => $appointment->id],
        ]);
        $appointment->delete();
    }
});`,
        },
      },
      {
        title: "Names are copied, then kept fresh",
        chose: "Scheduling stores patient and doctor names next to each appointment and updates them on user.name_updated.",
        over: "Calling the Users service for names every time appointments are listed.",
        cost: "A renamed user can show the old name for a moment, until the event arrives.",
      },
    ],
    lessons: [
      {
        title: "Consul for service discovery",
        body: "I wrote Discovery myself to understand registration, heartbeats and health checks from the inside. For a production rollout I would hand that job to Consul: health checks, a key-value store and DNS lookups come built in, and the gateway would read its routes from there.",
      },
      {
        title: "Keycloak for identity",
        body: "The gateway issues and checks JWTs with the admin, doctor and patient roles. Keycloak would take over sign-in, tokens and roles, add single sign-on and two-factor login, and leave every service checking one standard OpenID Connect token.",
      },
      {
        title: "Tracing across the services",
        body: "Every error already carries a request id. With OpenTelemetry and Grafana Tempo, that id would become a full trace: one request followed through the gateway, RabbitMQ and each service, with timings for every hop.",
      },
      {
        title: "Kubernetes for deployment",
        body: "Today the whole platform starts with Docker Compose. On Kubernetes, with a Helm chart per service, each service could scale on its own and be updated with rolling deploys and no downtime.",
      },
    ],
  },
};

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies[slug];
}
