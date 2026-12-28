/*
  Seven sheets of paper float above each other, one per code layer, sewn together by one thread. A request is
  a bead: it goes down the left side, waits at every sheet for its question, crosses over where it is refused
  (or on the last sheet, where it is saved) and comes back up the right side as the answer.

  All positions are numbers in one drawing (460 by 626). React only says which layer is open and how far the
  request got; CSS moves the sheets and their keys, and one loop moves the bead.
*/

type Layer = {
  name: string;
  question: string;
  job: string;
  never: string;
  stops: string;
  file: string;
  code: string[];
};

export const layers: Layer[] = [
  {
    name: "Middleware",
    question: "Is this caller allowed in?",
    job: "It checks who is calling, before anything else runs.",
    never: "Read the body, or know what an appointment is.",
    stops: "401 when the token is missing or wrong.",
    file: "Http/Middleware",
    code: [
      "public function handle(Request $request, Closure $next) {",
      "    $token = $request->header('X-Internal-Token', '');",
      "    $secret = config('app.internal_token');",
      "",
      "    if (! $secret || ! hash_equals($secret, $token)) {",
      "        throw new UnauthorizedException(); // 401",
      "    }",
      "    return $next($request);",
      "}",
    ],
  },
  {
    name: "Form request",
    question: "Is the data well formed?",
    job: "It checks the shape of the input, field by field.",
    never: "Ask if the slot is still free. That is a rule, not a shape.",
    stops: "422 with a list of the fields that are wrong.",
    file: "Http/Requests",
    code: [
      "public function rules(): array {",
      "    $day = ['date_format:Y-m-d', 'after_or_equal:today'];",
      "    return [",
      "        'doctorId' => ['required', 'uuid'],",
      "        'date' => ['required', ...$day],",
      "        'startTime' => ['required', 'date_format:H:i'],",
      "        'kind' => ['required', Rule::enum(Visit::class)],",
      "    ];",
      "}",
    ],
  },
  {
    name: "Controller",
    question: "Who takes care of this?",
    job: "It receives, hands the work over, and answers.",
    never: "Hold a business rule or a query. No if, no where.",
    stops: "Nothing. If it has to say no, a rule is in the wrong place.",
    file: "Http/Controllers",
    code: [
      "public function store(",
      "    BookAppointmentRequest $request,",
      "): JsonResponse {",
      "    $dto = BookingDTO::fromRequest($request);",
      "    $appointment = $this->bookAppointment->execute($dto);",
      "    $body = new AppointmentResource($appointment);",
      "",
      "    return ApiResponse::success($body, 201);",
      "}",
    ],
  },
  {
    name: "DTO",
    question: "Is every value typed?",
    job: "It carries typed data. The request object ends here.",
    never: "Change after it is made, or do any work.",
    stops: "Only my own mistakes: a wrong type fails at once, in my tests.",
    file: "DTOs",
    code: [
      "final readonly class BookingDTO {",
      "    public function __construct(",
      "        public string $patientId,",
      "        public string $doctorId,",
      "        public CarbonImmutable $startsAt,",
      "        public Visit $kind,",
      "        public ?string $notes = null,",
      "    ) {}",
      "}",
    ],
  },
  {
    name: "Action",
    question: "What are the steps?",
    job: "One use case, one class. It reads like a recipe.",
    never: "Know about HTTP: no request, no session, no JSON.",
    stops: "409 when two people book the same slot in the same second.",
    file: "Actions/Appointment",
    code: [
      "public function execute(BookingDTO $dto): Appointment {",
      "    $schedule = $this->schedules->of($dto->doctorId);",
      "    $schedule->assertBookable($dto->startsAt);",
      "    try {",
      "        return Appointment::book($dto);",
      "    } catch (UniqueConstraintViolationException) {",
      "        throw new SlotNotAvailableException();",
      "    }",
      "}",
    ],
  },
  {
    name: "Domain rules",
    question: "Do the rules allow it?",
    job: "It knows the business: free slots, and which status may follow which.",
    never: "Care who is asking: the website, the phone or a nightly job.",
    stops: "409 when the slot is taken, 422 when it is outside the schedule.",
    file: "Services, Enums, Exceptions",
    code: [
      "public function assertBookable(CarbonImmutable $at): void",
      "{",
      "    if (! $this->covers($at)) {",
      "        throw new SlotOutsideScheduleException(); // 422",
      "    }",
      "    if ($this->isTaken($at)) {",
      "        throw new SlotNotAvailableException(); // 409",
      "    }",
      "}",
    ],
  },
  {
    name: "Model and transaction",
    question: "Can both rows be saved?",
    job: "It saves the appointment and its event together, or not at all.",
    never: "Send the event itself. A worker does that after the commit.",
    stops: "Half saved work. A unique index refuses a double booking.",
    file: "Models",
    code: [
      "public static function book(BookingDTO $dto): self {",
      "    return DB::transaction(function () use ($dto) {",
      "        $saved = self::create($dto->toArray());",
      "        // both rows are saved, or none",
      "        OutboxEvent::record('appointment.booked', $saved);",
      "",
      "        return $saved;",
      "    });",
      "}",
    ],
  },
  {
    name: "Resource and response",
    question: "Is it the shape everyone expects?",
    job: "On the way back up, every answer gets the same shape, good or bad.",
    never: "Show a stack trace, or a column nobody asked for.",
    stops: "Nothing. It turns my own exceptions into clear answers.",
    file: "bootstrap/app.php",
    code: [
      "// all my exceptions share one parent, so one rule",
      "$exceptions->render(function (AppException $e) {",
      "    return ApiResponse::error(",
      "        code: $e->errorCode(),",
      "        message: $e->getMessage(),",
      "        status: $e->status(),",
      "    );",
      "});",
    ],
  },
];

export type Trip = { id: string; label: string; stop: number; code: string; word: string; said: string };
export const trips: Trip[] = [
  { id: "good", label: "A good request", stop: 6, code: "201", word: "Created", said: "Every layer said yes. The appointment and its event are saved together." },
  { id: "token", label: "No token", stop: 0, code: "401", word: "Unauthorized", said: "The middleware stopped it. The six layers below never heard about it." },
  { id: "date", label: "Wrong date", stop: 1, code: "422", word: "Not valid", said: "The form request stopped it. The controller was never called." },
  { id: "slot", label: "Slot taken", stop: 5, code: "409", word: "Conflict", said: "The domain rules stopped it. Nothing was written to the database." },
];
